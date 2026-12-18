package com.avoverseas.backend.common;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Component;

@Component
public class DatabaseSeeder implements CommandLineRunner {

    @Autowired
    private JdbcTemplate jdbcTemplate;

    @Override
    public void run(String... args) throws Exception {
        try {
            jdbcTemplate.execute("ALTER TABLE meetings ALTER COLUMN status VARCHAR(50)");
        } catch (Exception ignored) {}
        try {
            jdbcTemplate.execute("ALTER TABLE meetings ALTER COLUMN type VARCHAR(50)");
        } catch (Exception ignored) {}
        try {
            jdbcTemplate.execute("ALTER TABLE meetings ALTER COLUMN assignment_id DROP NOT NULL");
        } catch (Exception ignored) {}
    }
}
