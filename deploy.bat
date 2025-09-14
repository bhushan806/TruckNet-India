@echo off

REM Build the Next.js app
echo Building Next.js app...
call npm run build

REM Copy the built app to functions directory
echo Copying built app to functions directory...
xcopy /E /I .next functions\.next
xcopy /E /I public functions\public
copy package.json functions\
copy next.config.ts functions\

REM Install dependencies in functions directory
echo Installing Cloud Functions dependencies...
cd functions
call npm install
cd ..

REM Deploy to Firebase
echo Deploying to Firebase...
call firebase deploy --only functions,hosting

echo Deployment complete!
pause
