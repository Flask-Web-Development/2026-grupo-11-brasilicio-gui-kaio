import os, dotenv, secrets

values = dotenv.dotenv_values(".env.example")

to_replace = list(map(lambda x: x[0], filter(lambda item: "generate" in item[1], values.items())))

# load value from current env if it exists
if os.path.exists(".env"):
    values = dotenv.dotenv_values(".env")

for k in to_replace:
    values[k] = secrets.token_urlsafe(64)

with open(".env", "w") as file:
    for k, v in values.items():
        file.write(f"{k}={v}\n")

print(f"Generated {', '.join(to_replace)} in .env")
