# APK build notes

The Android release APK was built successfully in the Manus Sandbox on an ARM64 Ubuntu host. The build used JDK 17 at `/usr/lib/jvm/java-17-openjdk-arm64`, Gradle 9.4.1, Android SDK 37, build-tools 37.0.0, and NDK 27.1.12297006.

The first build failed at `:app:createBundleReleaseJsAndAssets` with `OS not recognized. Please set project.react.hermesCommand to the path of a working Hermes compiler.` React Native ships only an x86_64 `hermesc` at `node_modules/hermes-compiler/hermesc/linux64-bin/hermesc`, which cannot run on this ARM64 host. The successful rebuild set `hermesEnabled=false` in `android/gradle.properties`, so the APK uses JavaScriptCore (`libjsc.so`) instead of Hermes.

The build command was:

```bash
cd /home/ubuntu/mmextract/android
export JAVA_HOME=/usr/lib/jvm/java-17-openjdk-arm64
export ANDROID_HOME=/home/ubuntu/android-sdk
export ANDROID_SDK_ROOT=/home/ubuntu/android-sdk
export PATH=$JAVA_HOME/bin:$ANDROID_HOME/platform-tools:$ANDROID_HOME/cmdline-tools/latest/bin:$PATH
export EXPO_PUBLIC_API_BASE_URL=https://3000-iw1sd8b0rg9udfk4wm6sk-64ae6c41.us5.manus.computer
./gradlew :app:assembleRelease -Pandroid.enableMinifyInReleaseBuilds=false --no-daemon
```

Gradle reported `BUILD SUCCESSFUL in 24m 42s` with 618 actionable tasks. The output is `android/app/build/outputs/apk/release/app-release.apk`, copied to `demo/MM-Extract-v1.0.9-android.apk` (73 MB).

Verification results: `aapt` reports package `space.manus.mmextract.t110346254726430`, version name `1.0.9`, version code `1`, label `MM Extract`, launchable activity `.MainActivity`, and native code for `arm64-v8a` and `armeabi-v7a`. `apksigner` verifies the APK with the v2 scheme and reports the debug certificate `CN=Android Debug, OU=Android, O=Unknown, C=US`. The embedded `assets/app.config` contains the sandbox API origin. SHA-256: `57ccc950f33094192e9ef302c8051819779be928a2093eef7451f8ce08c2c5f2`.

The APK was not installed on a physical device or emulator. Launch behavior and on-device translation remain untested. The sandbox API URL is temporary and must be replaced with a stable server for long-term use.
