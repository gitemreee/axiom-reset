@echo off
REM AXIOM — Android debug APK derleme (Windows).
REM Neden kopyalayarak: proje yolu Windows MAX_PATH (260) sinirini astigi icin
REM Gradle canonical yol cozerken "Invalid file path" verir. Bu betik android/
REM agacini kisa bir yola (%USERPROFILE%\axapk) aynalar ve orada derler.
REM Kullanim:  npm run build  &&  npx cap sync android  &&  scripts\build-apk.bat
setlocal
set "ROOT=%~dp0.."
set "DEST=%USERPROFILE%\axapk"
if not defined JAVA_HOME set "JAVA_HOME=C:\Program Files\Android\Android Studio\jbr"
if not defined ANDROID_HOME set "ANDROID_HOME=%LOCALAPPDATA%\Android\Sdk"

echo [1/3] Kisa yola aynalama: %DEST%
robocopy "%ROOT%\android" "%DEST%\android" /MIR /NFL /NDL /NJH /NJS /NP >nul
robocopy "%ROOT%\node_modules\@capacitor\android" "%DEST%\node_modules\@capacitor\android" /E /NFL /NDL /NJH /NJS /NP >nul
robocopy "%ROOT%\node_modules\@capacitor\local-notifications" "%DEST%\node_modules\@capacitor\local-notifications" /E /NFL /NDL /NJH /NJS /NP >nul

REM local.properties: .properties dosyasinda ters bolu kacis karakteridir; duz bolu yaz
set "SDKFS=%ANDROID_HOME:\=/%"
echo sdk.dir=%SDKFS%> "%DEST%\android\local.properties"

cd /d "%DEST%\android"
if /i "%~1"=="release" goto release

echo [2/3] Gradle assembleDebug
call "%DEST%\android\gradlew.bat" assembleDebug
if errorlevel 1 exit /b %ERRORLEVEL%
echo [3/3] APK proje icine kopyalaniyor
copy /y "%DEST%\android\app\build\outputs\apk\debug\app-debug.apk" "%ROOT%\axiom-debug.apk" >nul
echo Hazir: %ROOT%\axiom-debug.apk
goto :eof

:release
echo [2/3] Gradle bundleRelease + assembleRelease (imza: android\key.properties)
call "%DEST%\android\gradlew.bat" bundleRelease assembleRelease
if errorlevel 1 exit /b %ERRORLEVEL%
echo [3/3] Ciktilar proje icine kopyalaniyor
copy /y "%DEST%\android\app\build\outputs\bundle\release\app-release.aab" "%ROOT%\axiom-release.aab" >nul
copy /y "%DEST%\android\app\build\outputs\apk\release\app-release.apk" "%ROOT%\axiom-release.apk" >nul
echo Hazir: axiom-release.aab (Play icin) + axiom-release.apk (cihaz testi)
endlocal
