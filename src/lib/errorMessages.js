import { ERROR_CODES } from "@/lib/errors";

const ERROR_MESSAGE_BY_CODE = {
  [ERROR_CODES.UNKNOWN]: "Something went wrong. Please try again.",
  [ERROR_CODES.VALIDATION]: "Please check your input and try again.",
  [ERROR_CODES.INVALID_EMAIL]: "Please enter a valid email address.",
  [ERROR_CODES.INVALID_TRIP_NAME]: "Trip name is required.",
  [ERROR_CODES.TRIP_NOT_FOUND]: "Trip not found.",
  [ERROR_CODES.TRIP_ACCESS_DENIED]: "You do not have access to this trip.",
  [ERROR_CODES.TRIP_CREATOR_ONLY]: "Only the trip creator can perform this action.",
  [ERROR_CODES.USER_DOES_NOT_EXIST]: "No user exists with this email.",
  [ERROR_CODES.MEMBER_ALREADY_EXISTS]: "This user is already in the trip.",
  [ERROR_CODES.DB_FUNCTION_MISSING]:
    "Database migration required. Run Supabase SQL hotfix/schema and try again.",
  [ERROR_CODES.EXPENSE_INVALID]: "Invalid expense data. Please check and try again.",
};

export function getErrorMessage(errorCode, fallbackMessage = "") {
  if (errorCode && ERROR_MESSAGE_BY_CODE[errorCode]) {
    return ERROR_MESSAGE_BY_CODE[errorCode];
  }

  return fallbackMessage || ERROR_MESSAGE_BY_CODE[ERROR_CODES.UNKNOWN];
}
