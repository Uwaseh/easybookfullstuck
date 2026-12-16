package rw.easybook.entity;

import com.fasterxml.jackson.annotation.JsonCreator;
import com.fasterxml.jackson.annotation.JsonValue;

/** The two kinds of account in EasyBook. In JSON they are written "passenger" and "admin". */
public enum Role {
    PASSENGER,
    ADMIN;

    @JsonValue
    public String toJson() {
        return name().toLowerCase();
    }

    @JsonCreator
    public static Role fromJson(String value) {
        return value == null ? null : Role.valueOf(value.trim().toUpperCase());
    }
}
