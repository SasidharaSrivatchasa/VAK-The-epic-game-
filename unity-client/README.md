# Unity 6 Client - VAK (Lingo Quest: The Shattered Tongue)

This workspace directory contains the Unity 6 client implementation for **VAK: Lingo Quest (The Shattered Tongue)**.

## Architecture & Component Overview

1. **`Network/WebSocketClient.cs`**:
   - Manages asynchronous, low-latency WebSocket streaming with the Python FastAPI backend (`/v1/ws/speech-stream`).
   - Dispatches real-time dialogue events, pronunciation accuracy metrics, and quest progression on Unity's main thread.

2. **`Cutscene/CutsceneManager.cs`**:
   - Manages the opening Isekai video cinematic using `UnityEngine.Video.VideoPlayer`.
   - Handles player skip actions and smooth alpha crossfade transitions into the interactive 3D environment and UI overlay.

3. **`UI/UIManager.cs`**:
   - Implements the **3-Language Framework UI Overlay**:
     - **English (EN)**: System HUD, quest objective logs, and navigation menus.
     - **Telugu (TE)**: Native companion hints and explanations panel.
     - **Japanese (JA)**: Target voicecasting prompts, NPC speech bubbles, and IPA phonetic guides.

4. **`Models/NetworkSchemas.cs`**:
   - Serializable C# data structures matching backend JSON WebSocket schemas.

## How to Setup in Unity 6

1. Open **Unity Hub** and select **Add project from disk**.
2. Select the `unity-client` folder.
3. Open `Assets/Scenes/MainScene.unity` (or create a sample 3D scene).
4. Create an empty GameObject named `[VAK_Core_Manager]` in your scene and attach:
   - `WebSocketClient.cs`
   - `CutsceneManager.cs`
   - `UIManager.cs`
5. Connect your Canvas UI text fields to the `UIManager` inspector slots.
6. Ensure the Python FastAPI backend is running (`ws://localhost:8000/v1/ws/speech-stream`).
