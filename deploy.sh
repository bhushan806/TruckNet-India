#!/bin/bash

# Build the Next.js app
echo "Building Next.js app..."
npm run build

# Copy the built app to functions directory
echo "Copying built app to functions directory..."
cp -r .next functions/
cp -r public functions/
cp package.json functions/
cp next.config.ts functions/

# Install dependencies in functions directory
echo "Installing Cloud Functions dependencies..."
cd functions
npm install
cd ..

# Deploy to Firebase
echo "Deploying to Firebase..."
firebase deploy --only functions,hosting

echo "Deployment complete!"
