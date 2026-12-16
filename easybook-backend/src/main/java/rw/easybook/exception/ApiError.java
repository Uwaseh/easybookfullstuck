package rw.easybook.exception;

import java.time.LocalDateTime;
import java.util.Map;

/**
 * The JSON body of every error answer, e.g.
 * { "status": 400, "message": "Please correct the fields.", "errors": { "price": "..." } }
 * "errors" maps a form field to its message so React can show it under that field.
 */
public record ApiError(int status, String error, String message, Map<String, String> errors, String path,
                       LocalDateTime timestamp) {
}
