package rw.easybook.exception;

/** Answered with 401 Unauthorized when a login fails. */
public class UnauthorizedException extends RuntimeException {
    public UnauthorizedException(String message) {
        super(message);
    }
}
