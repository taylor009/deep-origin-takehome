#!/bin/bash

# URL Shortener Development Setup Script

echo "🔗 Starting URL Shortener Development Environment"
echo "=================================================="

# Function to check if Node.js is installed
check_node() {
    if ! command -v node &> /dev/null; then
        echo "❌ Node.js is not installed. Please install Node.js v16 or higher."
        exit 1
    fi
    
    NODE_VERSION=$(node -v | cut -d 'v' -f 2 | cut -d '.' -f 1)
    if [ "$NODE_VERSION" -lt 16 ]; then
        echo "❌ Node.js version $NODE_VERSION is too old. Please install Node.js v16 or higher."
        exit 1
    fi
    
    echo "✅ Node.js $(node -v) found"
}

# Function to install dependencies
install_deps() {
    echo ""
    echo "📦 Installing dependencies..."
    
    echo "Installing backend dependencies..."
    cd backend && npm install
    if [ $? -ne 0 ]; then
        echo "❌ Failed to install backend dependencies"
        exit 1
    fi
    
    echo "Installing frontend dependencies..."
    cd ../frontend && npm install
    if [ $? -ne 0 ]; then
        echo "❌ Failed to install frontend dependencies"
        exit 1
    fi
    
    cd ..
    echo "✅ All dependencies installed successfully"
}

# Function to start the application
start_app() {
    echo ""
    echo "🚀 Starting the application..."
    echo "Backend will run on: http://localhost:3001"
    echo "Frontend will run on: http://localhost:3000"
    echo ""
    echo "Press Ctrl+C to stop both servers"
    echo ""

    # Start backend in background
    cd backend
    npm run dev &
    BACKEND_PID=$!
    
    # Wait a moment for backend to start
    sleep 3
    
    # Start frontend in background
    cd ../frontend
    npm start &
    FRONTEND_PID=$!
    
    # Function to cleanup on exit
    cleanup() {
        echo ""
        echo "🛑 Stopping servers..."
        kill $BACKEND_PID 2>/dev/null
        kill $FRONTEND_PID 2>/dev/null
        exit 0
    }
    
    # Set trap to cleanup on exit
    trap cleanup INT TERM
    
    # Wait for both processes
    wait $BACKEND_PID $FRONTEND_PID
}

# Main execution
main() {
    check_node
    
    # Check if dependencies need to be installed
    if [ ! -d "backend/node_modules" ] || [ ! -d "frontend/node_modules" ]; then
        install_deps
    else
        echo "✅ Dependencies already installed"
    fi
    
    start_app
}

# Run main function
main