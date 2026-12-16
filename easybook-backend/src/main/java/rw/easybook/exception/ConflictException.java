package rw.easybook.exception;

/** Answered with 409 Conflict, e.g. an email that is already used. */
public class ConflictException extends RuntimeException {
    private final String field;

    public ConflictException(String field, String message) {
        super(message);
        this.field = field;
    }

    public String getField() {
        return field;
    }
}
