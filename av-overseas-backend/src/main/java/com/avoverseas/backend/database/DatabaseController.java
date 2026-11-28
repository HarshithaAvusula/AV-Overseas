package com.avoverseas.backend.database;

import com.avoverseas.backend.user.User;
import com.avoverseas.backend.user.UserRepository;
import com.avoverseas.backend.user.UserRole;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import javax.sql.DataSource;
import java.sql.Connection;
import java.sql.DatabaseMetaData;
import java.util.*;

@RestController
@RequestMapping("/api/v1/database")
public class DatabaseController {

    @Autowired
    private JdbcTemplate jdbcTemplate;

    @Autowired
    private DataSource dataSource;

    @Autowired
    private UserRepository userRepository;

    private User getAuthenticatedAdmin() {
        String email = SecurityContextHolder.getContext().getAuthentication().getName();
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("Authenticated user not found"));
        if (user.getRole() != UserRole.ADMIN) {
            throw new org.springframework.security.access.AccessDeniedException("Admin access required for database management");
        }
        return user;
    }

    public record TableSummary(String tableName, long rowCount) {}
    public record DatabaseOverview(
            String databaseProductName,
            String databaseProductVersion,
            String url,
            String status,
            int tableCount,
            List<TableSummary> tables
    ) {}

    public record TableDataResponse(
            String tableName,
            List<String> columns,
            List<Map<String, Object>> rows
    ) {}

    public record QueryRequest(String query) {}

    private static final List<String> KNOWN_TABLES = List.of(
            "USERS",
            "ASSIGNMENTS",
            "PAYMENTS",
            "EXPERT_PAYOUTS",
            "MEETINGS",
            "EXPERT_AVAILABILITY",
            "ASSIGNMENT_FILES",
            "ASSIGNMENT_ACTIVITIES",
            "NOTIFICATIONS",
            "CHAT_MESSAGES"
    );

    @GetMapping("/overview")
    public ResponseEntity<?> getOverview() {
        getAuthenticatedAdmin();
        try (Connection conn = dataSource.getConnection()) {
            DatabaseMetaData metaData = conn.getMetaData();
            String prodName = metaData.getDatabaseProductName();
            String prodVersion = metaData.getDatabaseProductVersion();
            String url = metaData.getURL();

            List<TableSummary> summaries = new ArrayList<>();
            for (String tbl : KNOWN_TABLES) {
                try {
                    Long count = jdbcTemplate.queryForObject("SELECT COUNT(*) FROM " + tbl, Long.class);
                    summaries.add(new TableSummary(tbl, count != null ? count : 0));
                } catch (Exception ignored) {
                    // table may vary in name or case
                }
            }

            return ResponseEntity.ok(new DatabaseOverview(
                    prodName,
                    prodVersion,
                    url,
                    "CONNECTED & HEALTHY",
                    summaries.size(),
                    summaries
            ));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("error", e.getMessage()));
        }
    }

    @GetMapping("/tables/{tableName}")
    public ResponseEntity<?> getTableData(@PathVariable String tableName) {
        getAuthenticatedAdmin();
        String upper = tableName.toUpperCase();
        if (!KNOWN_TABLES.contains(upper)) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(Map.of("error", "Invalid table name"));
        }

        try {
            List<Map<String, Object>> rows = jdbcTemplate.queryForList("SELECT * FROM " + upper + " LIMIT 100");
            List<String> columns = new ArrayList<>();
            if (!rows.isEmpty()) {
                columns.addAll(rows.get(0).keySet());
            } else {
                jdbcTemplate.query("SELECT * FROM " + upper + " WHERE 1=0", rs -> {
                    var rsMeta = rs.getMetaData();
                    for (int i = 1; i <= rsMeta.getColumnCount(); i++) {
                        columns.add(rsMeta.getColumnName(i));
                    }
                    return null;
                });
            }

            return ResponseEntity.ok(new TableDataResponse(upper, columns, rows));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("error", e.getMessage()));
        }
    }

    @PostMapping("/query")
    public ResponseEntity<?> executeQuery(@RequestBody QueryRequest req) {
        getAuthenticatedAdmin();
        if (req.query() == null || req.query().trim().isEmpty()) {
            return ResponseEntity.badRequest().body(Map.of("error", "Query cannot be empty"));
        }

        String trimmed = req.query().trim();
        if (!trimmed.toLowerCase().startsWith("select")) {
            return ResponseEntity.badRequest().body(Map.of("error", "Only SELECT queries are permitted from the web console. Use H2 Console for DDL/DML."));
        }

        try {
            String sql = trimmed.toLowerCase().contains("limit") ? trimmed : trimmed + " LIMIT 100";
            List<Map<String, Object>> rows = jdbcTemplate.queryForList(sql);
            List<String> columns = rows.isEmpty() ? List.of() : new ArrayList<>(rows.get(0).keySet());
            return ResponseEntity.ok(new TableDataResponse("CUSTOM_QUERY", columns, rows));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }
}
