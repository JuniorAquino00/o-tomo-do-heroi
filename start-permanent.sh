#!/bin/bash

# Script de inicialização permanente para "O Tomo do Heroi"
# Este script garante que o site permaneça em execução contínua

PROJECT_DIR="/home/ubuntu/o-tomo-do-heroi"
LOG_DIR="/home/ubuntu/o-tomo-do-heroi/logs"
PID_FILE="/home/ubuntu/o-tomo-do-heroi/.pid"

# Criar diretório de logs
mkdir -p "${LOG_DIR}"

# Função para iniciar o servidor
start_server() {
    cd "${PROJECT_DIR}"
    
    # Verificar se o servidor já está rodando
    if [ -f "${PID_FILE}" ]; then
        OLD_PID=$(cat "${PID_FILE}")
        if kill -0 "${OLD_PID}" 2>/dev/null; then
            echo "Servidor já está em execução (PID: ${OLD_PID})"
            return 0
        fi
    fi
    
    # Iniciar o servidor em background
    nohup pnpm start > "${LOG_DIR}/server.log" 2>&1 &
    echo $! > "${PID_FILE}"
    echo "Servidor iniciado com sucesso (PID: $!)"
}

# Função para parar o servidor
stop_server() {
    if [ -f "${PID_FILE}" ]; then
        PID=$(cat "${PID_FILE}")
        if kill -0 "${PID}" 2>/dev/null; then
            kill "${PID}"
            rm "${PID_FILE}"
            echo "Servidor parado com sucesso"
        fi
    fi
}

# Função para reiniciar o servidor
restart_server() {
    stop_server
    sleep 2
    start_server
}

# Função para verificar o status
status_server() {
    if [ -f "${PID_FILE}" ]; then
        PID=$(cat "${PID_FILE}")
        if kill -0 "${PID}" 2>/dev/null; then
            echo "Servidor está em execução (PID: ${PID})"
            return 0
        fi
    fi
    echo "Servidor não está em execução"
    return 1
}

# Processar argumentos
case "${1:-start}" in
    start)
        start_server
        ;;
    stop)
        stop_server
        ;;
    restart)
        restart_server
        ;;
    status)
        status_server
        ;;
    *)
        echo "Uso: $0 {start|stop|restart|status}"
        exit 1
        ;;
esac

