package rw.easybook.exception;

/** Answered with 400 Bad Request for rules that need the database to check. */
public class BadRequestException extends RuntimeException {
    private final String field;

    public BadRequestException(String field, String message) {
        super(message);
        this.field = field;
    }

    public String getField() {
        return field;
    }
}
