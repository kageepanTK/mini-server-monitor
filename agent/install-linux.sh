
#!/usr/bin/env bash
set -euo pipefail

APP_DIR="/opt/serverwatch-agent"
CONFIG_DIR="/etc/serverwatch"
SERVICE_FILE="/etc/systemd/system/serverwatch-agent.service"
SERVICE_USER="serverwatch"

echo "Installing ServerWatch Agent..."

# Check root privileges
if [[ "$EUID" -ne 0 ]]; then
    echo "Please run this installer using sudo."
    exit 1
fi

# Check Linux
if [[ "$(uname -s)" != "Linux" ]]; then
    echo "This installer supports Linux only."
    exit 1
fi

# Locate installer files
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PACKAGE_DIR="$SCRIPT_DIR/serverwatch_agent"
REQUIREMENTS="$SCRIPT_DIR/requirements.txt"

if [[ ! -f "$PACKAGE_DIR/main.py" || ! -f "$REQUIREMENTS" ]]; then
    echo "Agent package or requirements file is missing."
    exit 1
fi

# Install system dependencies
apt-get update
apt-get install -y python3 python3-venv python3-pip

# Create dedicated service user
if ! id "$SERVICE_USER" >/dev/null 2>&1; then
    useradd --system --no-create-home --shell /usr/sbin/nologin "$SERVICE_USER"
fi

# Prepare directories
mkdir -p "$APP_DIR/agent"
mkdir -p "$CONFIG_DIR"

# Copy the package, preserving the Python import structure
cp -a "$PACKAGE_DIR" "$APP_DIR/agent/"
cp "$REQUIREMENTS" "$APP_DIR/agent/requirements.txt"

# Create virtual environment
python3 -m venv "$APP_DIR/venv"

# Install dependencies
"$APP_DIR/venv/bin/pip" install --no-cache-dir \
    -r "$APP_DIR/agent/requirements.txt"

# Set application permissions
chown -R root:root "$APP_DIR/agent"
find "$APP_DIR/agent" -type d -exec chmod 755 {} \;
find "$APP_DIR/agent" -type f -exec chmod 644 {} \;

# Create configuration if it doesn't exist
if [[ ! -f "$CONFIG_DIR/agent.env" ]]; then
    cat > "$CONFIG_DIR/agent.env" <<'EOF'
COLLECTOR_API_URL=https://serverwatch-api.onrender.com/api/v1/metrics
SERVER_ID=CHANGE_ME
COLLECTOR_API_KEY=CHANGE_ME
COLLECTION_INTERVAL_SECONDS=10
EOF
    echo "Created $CONFIG_DIR/agent.env"
fi

# Allow the service user to read configuration
chown root:"$SERVICE_USER" "$CONFIG_DIR"
chmod 750 "$CONFIG_DIR"

chown root:"$SERVICE_USER" "$CONFIG_DIR/agent.env"
chmod 640 "$CONFIG_DIR/agent.env"

# Create systemd service
cat > "$SERVICE_FILE" <<EOF
[Unit]
Description=ServerWatch Monitoring Agent
After=network-online.target
Wants=network-online.target

[Service]
Type=simple
User=$SERVICE_USER
WorkingDirectory=$APP_DIR
Environment=PYTHONUNBUFFERED=1
Environment=SERVERWATCH_ENV_FILE=$CONFIG_DIR/agent.env
ExecStart=$APP_DIR/venv/bin/python -m agent.serverwatch_agent.main
Restart=always
RestartSec=10

[Install]
WantedBy=multi-user.target
EOF

systemctl daemon-reload
systemctl enable serverwatch-agent

echo ""
echo "ServerWatch Agent installation completed."
echo "Edit $CONFIG_DIR/agent.env before starting the service."
echo "Then run: sudo systemctl start serverwatch-agent"
