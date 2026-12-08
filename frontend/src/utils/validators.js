export function validateEmail(email) {
  if (!email?.trim()) return "Email is required";
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!re.test(email.trim())) return "Enter a valid email address (e.g., name@example.com)";
  return "";
}

export function validateUsername(username) {
  if (!username?.trim()) return "Username is required";
  if (username.trim().length < 3) return "Username must be at least 3 characters";
  if (!/^[a-zA-Z0-9_.-]+$/.test(username.trim())) {
    return "Username can only contain letters, numbers, underscores, dots, and hyphens";
  }
  return "";
}

export function validatePassword(password) {
  if (!password) return "Password is required";
  if (password.length < 6) return "Password must be at least 6 characters";
  return "";
}

export function validateImageFile(file, maxMB = 5) {
  if (!file) return "";
  if (!file.type.startsWith("image/")) return "Please select a valid image file";
  if (file.size > maxMB * 1024 * 1024) return `Image must be smaller than ${maxMB}MB`;
  return "";
}

export function validateVideoFile(file, maxMB = 100) {
  if (!file) return "Video file is required";
  if (!file.type.startsWith("video/")) return "Please select a valid video file";
  if (file.size > maxMB * 1024 * 1024) return `Video must be smaller than ${maxMB}MB`;
  return "";
}
