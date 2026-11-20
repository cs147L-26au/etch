// The password rules for a new account. The form checks them before it calls
// Supabase, and the "Make your account" screen lists them under the field.
// Supabase's own minimum is also 6 characters (its weak_password error).
export const minPasswordLength = 6;

export type PasswordRule = {
  id: string;
  /** UI copy, shown under the field and read by screen readers. */
  label: string;
  isMet: (password: string) => boolean;
};

export const passwordRules: PasswordRule[] = [
  {
    id: "length",
    label: `At least ${minPasswordLength} characters`,
    isMet: (password) => password.length >= minPasswordLength,
  },
];

export const unmetPasswordRules = (password: string): PasswordRule[] =>
  passwordRules.filter((rule) => !rule.isMet(password));
