import os
import asyncio
import tempfile
import threading
import requests
import pygame

class TTSManager:
    def __init__(self, assets_dir):
        self.assets_dir = assets_dir
        self.models_dir = os.path.join(assets_dir, "models")
        os.makedirs(self.models_dir, exist_ok=True)
        
        # Engine instances
        self.kokoro = None
        self.piper = None
        
        # Audio lock to prevent overlapping speech
        self.speech_lock = threading.Lock()
        
        # Track the current speech sound to allow manual stopping if needed
        self.current_sound = None

    def stop(self):
        """Stops current speech."""
        if self.current_sound:
            try:
                self.current_sound.stop()
            except:
                pass
            self.current_sound = None

    def speak(self, text, engine_name):
        """Main entry point to speak text using the selected engine."""
        if not text:
            return
            
        with self.speech_lock:
            print(f"### TTS: Starting speech for engine '{engine_name}'")
            try:
                if engine_name == "edge-tts":
                    self._speak_edge_tts(text)
                elif engine_name == "Piper":
                    self._speak_piper(text)
                elif engine_name == "Kokoro-82M":
                    self._speak_kokoro(text)
                else:
                    self._speak_edge_tts(text)
            except Exception as e:
                print(f"### ERROR: TTS main loop failed for '{engine_name}': {e}")

    def _play_audio(self, file_path):
        """Helper to play audio file via pygame Sound (separate from music channel)."""
        try:
            if not os.path.exists(file_path):
                print(f"### ERROR: Audio file not found: {file_path}")
                return
            
            file_size = os.path.getsize(file_path)
            print(f"### DEBUG: Playing audio from {file_path} (size: {file_size} bytes)")
            
            if file_size == 0:
                print("### ERROR: Audio file is empty.")
                return

            sound = pygame.mixer.Sound(file_path)
            self.current_sound = sound
            channel = sound.play()
            while channel and channel.get_busy():
                pygame.time.Clock().tick(10)
            self.current_sound = None
        except Exception as e:
            print(f"### ERROR: Audio playback failed: {e}")

    def _speak_edge_tts(self, text):
        try:
            import edge_tts
            async def generate():
                with tempfile.NamedTemporaryFile(delete=False, suffix='.mp3') as fp:
                    temp_file = fp.name
                communicate = edge_tts.Communicate(text, "en-US-AvaNeural")
                await communicate.save(temp_file)
                return temp_file
            
            # Use existing loop or create new one safely
            try:
                loop = asyncio.get_event_loop()
            except RuntimeError:
                loop = asyncio.new_event_loop()
                asyncio.set_event_loop(loop)
            
            temp_file = loop.run_until_complete(generate())
            self._play_audio(temp_file)
            try: os.remove(temp_file)
            except: pass
        except Exception as e:
            print(f"### ERROR: edge-tts failed: {e}")

    def _download_file(self, url, dest_path):
        if os.path.exists(dest_path) and os.path.getsize(dest_path) > 0:
            return True
        print(f"### INFO: Downloading model to {dest_path}... This may take a moment.")
        try:
            response = requests.get(url, stream=True, timeout=30)
            response.raise_for_status()
            with open(dest_path, 'wb') as f:
                for chunk in response.iter_content(chunk_size=8192):
                    if chunk:
                        f.write(chunk)
            print(f"### SUCCESS: Downloaded {dest_path}")
            return True
        except Exception as e:
            print(f"### ERROR: Download failed for {url}: {e}")
            return False

    def _speak_piper(self, text):
        try:
            model_name = "en_US-lessac-medium"
            model_path = os.path.join(self.models_dir, f"{model_name}.onnx")
            config_path = model_path + ".json"
            
            # HuggingFace v1.0.0 URLs
            base_url = "https://huggingface.co/rhasspy/piper-voices/resolve/v1.0.0/en/en_US/lessac/medium"
            m_ok = self._download_file(f"{base_url}/{model_name}.onnx", model_path)
            c_ok = self._download_file(f"{base_url}/{model_name}.onnx.json", config_path)
            
            if not (m_ok and c_ok):
                raise RuntimeError("Failed to download Piper model files")

            import piper
            import wave
            if not self.piper:
                print(f"### INFO: Loading Piper model: {model_path}")
                self.piper = piper.PiperVoice.load(model_path, config_path)
            
            with tempfile.NamedTemporaryFile(delete=False, suffix='.wav') as fp:
                temp_file = fp.name
            
            # Piper synthesize returns a generator of chunks
            with wave.open(temp_file, "wb") as wav_file:
                wav_file.setnchannels(1)
                wav_file.setsampwidth(2) # 16-bit
                wav_file.setframerate(self.piper.config.sample_rate)
                for audio_bytes in self.piper.synthesize(text):
                    wav_file.writeframes(audio_bytes)
            
            self._play_audio(temp_file)
            try: os.remove(temp_file)
            except: pass
        except Exception as e:
            print(f"### ERROR: Piper execution failed: {e}. Falling back to edge-tts.")
            self._speak_edge_tts(text)

    def _speak_kokoro(self, text):
        try:
            model_path = os.path.join(self.models_dir, "kokoro-v1.0.onnx")
            voices_path = os.path.join(self.models_dir, "voices-v1.0.bin")
            
            # GitHub Releases for kokoro-onnx
            base_url = "https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0"
            m_ok = self._download_file(f"{base_url}/kokoro-v1.0.onnx", model_path)
            v_ok = self._download_file(f"{base_url}/voices-v1.0.bin", voices_path)
            
            if not (m_ok and v_ok):
                raise RuntimeError("Failed to download Kokoro model files")

            from kokoro_onnx import Kokoro
            if not self.kokoro:
                print(f"### INFO: Loading Kokoro model: {model_path}")
                self.kokoro = Kokoro(model_path, voices_path)
            
            # Use a very distinct voice (am_adam is a clear male voice)
            samples, sample_rate = self.kokoro.create(text, voice="am_adam", speed=1.0, lang="en-us")
            
            import soundfile as sf
            with tempfile.NamedTemporaryFile(delete=False, suffix='.wav') as fp:
                temp_file = fp.name
            sf.write(temp_file, samples, sample_rate)
            
            self._play_audio(temp_file)
            try: os.remove(temp_file)
            except: pass
        except Exception as e:
            print(f"### ERROR: Kokoro execution failed: {e}. Falling back to edge-tts.")
            self._speak_edge_tts(text)
