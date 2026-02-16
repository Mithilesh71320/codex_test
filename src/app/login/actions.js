"use server";

import { redirect } from "next/navigation";
import { getSupabaseServerClient } from "@/lib/supabaseServer";
import { sanitizeNextPath } from "@/lib/auth";

function validateCredentials(formData) {
  const email = String(formData.get("email") || "").trim().toLowerCase();
  const password = String(formData.get("password") || "");

  if (!email || !password) {
    return { email, password, error: "Email and password are required." };
  }

  if (password.length < 6) {
    return { email, password, error: "Password must be at least 6 characters." };
  }

  return { email, password, error: null };
}

export async function loginAction(_prevState, formData) {
  const { email, password, error } = validateCredentials(formData);

  if (error) {
    return { error, success: "" };
  }

  const nextPath = sanitizeNextPath(formData.get("next"));
  const supabase = await getSupabaseServerClient();
  const { error: signInError } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (signInError) {
    return { error: signInError.message, success: "" };
  }

  redirect(nextPath);
}

export async function signupAction(_prevState, formData) {
  const { email, password, error } = validateCredentials(formData);

  if (error) {
    return { error, success: "" };
  }

  const nextPath = sanitizeNextPath(formData.get("next"));
  const supabase = await getSupabaseServerClient();
  const { data, error: signUpError } = await supabase.auth.signUp({
    email,
    password,
  });

  if (signUpError) {
    return { error: signUpError.message, success: "" };
  }

  if (data.session) {
    redirect(nextPath);
  }

  return {
    error: "",
    success:
      "Account created. Check your email for verification, then log in.",
  };
}

export async function logoutAction() {
  const supabase = await getSupabaseServerClient();
  await supabase.auth.signOut();
  redirect("/login");
}
