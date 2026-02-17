export const ERROR_CODES = {
  UNKNOWN: "error_unknown",
  VALIDATION: "error_validation",
  INVALID_EMAIL: "error_invalid_email",
  INVALID_TRIP_NAME: "error_invalid_trip_name",
  TRIP_NOT_FOUND: "error_trip_not_found",
  TRIP_ACCESS_DENIED: "error_trip_access_denied",
  TRIP_CREATOR_ONLY: "error_trip_creator_only",
  USER_DOES_NOT_EXIST: "error_user_does_not_exist",
  MEMBER_ALREADY_EXISTS: "error_member_already_exists",
  DB_FUNCTION_MISSING: "error_db_function_missing",
  EXPENSE_INVALID: "error_expense_invalid",
};

export function createAppError(code, message) {
  const error = new Error(message);
  error.code = code || ERROR_CODES.UNKNOWN;
  return error;
}

export function getActionError(error, fallbackCode = ERROR_CODES.UNKNOWN) {
  const errorCode = error?.code || fallbackCode;
  const errorMessage = error?.message || "Something went wrong.";

  return {
    error: errorMessage,
    errorCode,
  };
}
