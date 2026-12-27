from app.core.auth import hash_password, verify_password

password = "MySecurePassword123"

# Hash the password
hashed = hash_password(password)

print("Original password:", password)
print("Hashed password:", hashed)

# Verify correct password
print("Correct password:", verify_password(password, hashed))

# Verify incorrect password
print(
    "Incorrect password:",
    verify_password("WrongPassword123", hashed)
)