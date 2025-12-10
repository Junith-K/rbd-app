import { createAudioPlayer } from 'expo-audio';
import type { AudioPlayer, AudioStatus } from 'expo-audio';

let audioPlayer: AudioPlayer | null = null;

/**
 * Initialize and play the respawn sound
 */
export const playRespawnSound = async (): Promise<void> => {
  try {
    // Remove previous player if exists
    if (audioPlayer) {
      audioPlayer.remove();
      audioPlayer = null;
    }

    // Create new audio player instance with the audio source
    const source = require('../../assets/respawn_sound.mp3');
    audioPlayer = createAudioPlayer(source);

    // Set volume to maximum
    audioPlayer.volume = 1.0;

    // Play the sound
    audioPlayer.play();

    // Clean up after playback finishes
    audioPlayer.addListener('playbackStatusUpdate', (status: AudioStatus) => {
      if (!status.playing && status.currentTime >= status.duration && status.duration > 0) {
        audioPlayer?.remove();
        audioPlayer = null;
      }
    });
  } catch (error) {
    console.error('Failed to play respawn sound:', error);
  }
};

/**
 * Initialize audio mode for the app
 */
export const initializeAudio = async (): Promise<void> => {
  try {
    // Audio mode configuration is handled automatically by expo-audio
    // No manual setup needed in SDK 54+
  } catch (error) {
    console.error('Failed to initialize audio:', error);
  }
};
