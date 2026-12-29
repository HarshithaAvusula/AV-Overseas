package com.avoverseas.backend.chat;

import org.springframework.stereotype.Component;
import org.springframework.web.socket.CloseStatus;
import org.springframework.web.socket.TextMessage;
import org.springframework.web.socket.WebSocketSession;
import org.springframework.web.socket.handler.TextWebSocketHandler;

import java.util.Map;
import java.util.Set;
import java.util.concurrent.ConcurrentHashMap;

@Component
public class ChatWebSocketHandler extends TextWebSocketHandler {

    private final Map<String, Set<WebSocketSession>> rooms = new ConcurrentHashMap<>();

    private String getAssignmentId(WebSocketSession session) {
        if (session.getUri() == null || session.getUri().getQuery() == null) return "global";
        for (String param : session.getUri().getQuery().split("&")) {
            String[] kv = param.split("=");
            if (kv.length == 2 && "assignmentId".equals(kv[0])) {
                return kv[1];
            }
        }
        return "global";
    }

    @Override
    public void afterConnectionEstablished(WebSocketSession session) {
        String room = getAssignmentId(session);
        rooms.computeIfAbsent(room, k -> ConcurrentHashMap.newKeySet()).add(session);
    }

    @Override
    public void afterConnectionClosed(WebSocketSession session, CloseStatus status) {
        String room = getAssignmentId(session);
        Set<WebSocketSession> set = rooms.get(room);
        if (set != null) {
            set.remove(session);
        }
    }

    @Override
    protected void handleTextMessage(WebSocketSession session, TextMessage message) {
        String room = getAssignmentId(session);
        broadcastToRoom(room, message.getPayload(), session);
    }

    public void broadcastToRoom(String assignmentId, String payload, WebSocketSession exclude) {
        Set<WebSocketSession> set = rooms.get(assignmentId);
        if (set == null) return;
        for (WebSocketSession s : set) {
            if (s.isOpen() && (exclude == null || !s.getId().equals(exclude.getId()))) {
                try {
                    s.sendMessage(new TextMessage(payload));
                } catch (Exception ignored) {}
            }
        }
    }
}
