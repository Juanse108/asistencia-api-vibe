#!/bin/bash
# Script para desplegar la API en Fly.io

export PATH="$PATH:$HOME/.fly/bin"

echo "🚀 Iniciando despliegue en Fly.io..."

# Crear la app si no existe
flyctl apps create asistencia-api-vibe 2>/dev/null || echo "App ya existe"

# Desplegar
echo "📦 Desplegando aplicación..."
flyctl deploy

echo "✅ Despliegue completado"
echo "🌐 Tu API está disponible en:"
flyctl info --name asistencia-api-vibe | grep -i "hostname"
