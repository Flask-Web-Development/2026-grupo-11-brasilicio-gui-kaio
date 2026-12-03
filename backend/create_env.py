import dotenv, secrets
from pathlib import Path

backend_dir = Path(__file__).resolve().parent
env_example_path = backend_dir / ".env.example"
env_path = backend_dir / ".env"

frontend_dir = backend_dir.parent / "frontend"
front_example_path = frontend_dir / ".env.example"
front_env_path = frontend_dir / ".env.local"


def write_env(path, values):
    with open(path, "w") as file:
        for k, v in values.items():
            file.write(f"{k}={v if v is not None else ''}\n")

values = dotenv.dotenv_values(env_example_path)
to_replace = [k for k, v in values.items() if v and "generate" in v]

if env_path.exists():
    values = dotenv.dotenv_values(env_path)

for k in to_replace:
    values[k] = secrets.token_urlsafe(64)

write_env(env_path, values)
print(f"Gerado em {env_path}: {', '.join(to_replace)}")

if frontend_dir.exists():
    if front_env_path.exists():
        front_values = dotenv.dotenv_values(front_env_path)
    else:
        front_values = dotenv.dotenv_values(front_example_path)

    front_values["SUAP_SYNC_SECRET"] = values["SUAP_SYNC_SECRET"]
    for k, v in list(front_values.items()):
        if v and "generate" in v:
            front_values[k] = secrets.token_urlsafe(64)

    write_env(front_env_path, front_values)
    print(f"SUAP_SYNC_SECRET copiado para {front_env_path}")
else:
    print("Pasta frontend não encontrada: copie o SUAP_SYNC_SECRET manualmente.")