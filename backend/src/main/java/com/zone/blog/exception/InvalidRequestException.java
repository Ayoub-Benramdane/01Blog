package com.zone.blog.exception;

import org.springframework.http.HttpStatus;

public class InvalidRequestException extends ApiException {
    public InvalidRequestException(String errorCode, String message) {
        super(errorCode, message);
    }

    public InvalidRequestException(String errorCode, String message, Throwable cause) {
        super(errorCode, message, cause);
    }

    public HttpStatus getHttpStatus() {
        return HttpStatus.BAD_REQUEST;
    }
}
