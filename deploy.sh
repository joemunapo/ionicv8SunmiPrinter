#!/bin/bash
ionic build &&
npx cap sync android &&
cd android &&
./gradlew assembleDebug &&
adb install -r app/build/outputs/apk/debug/app-debug.apk &&
cd ..
