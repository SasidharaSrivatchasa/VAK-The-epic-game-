using System;
using System.Collections;
using UnityEngine;
using UnityEngine.Video;
using UnityEngine.UI;

namespace VAK.Cutscene
{
    [RequireComponent(typeof(VideoPlayer))]
    public class CutsceneManager : MonoBehaviour
    {
        [Header("Video Player Settings")]
        [SerializeField] private VideoPlayer videoPlayer;
        [SerializeField] private CanvasGroup videoOverlayCanvasGroup;
        [SerializeField] private Button skipButton;
        [SerializeField] private float fadeDuration = 1.5f;

        [Header("3D Scene & UI Targets")]
        [SerializeField] private GameObject gameplay3DEnvironment;
        [SerializeField] private GameObject deskUIOverlay;

        public event Action OnCutsceneFinished;

        private void Awake()
        {
            if (videoPlayer == null)
            {
                videoPlayer = GetComponent<VideoPlayer>();
            }
        }

        private void Start()
        {
            // Subscribe to video completion event
            videoPlayer.loopPointReached += HandleVideoEnd;

            if (skipButton != null)
            {
                skipButton.onClick.AddListener(SkipCutscene);
            }

            PlayOpeningCutscene();
        }

        public void PlayOpeningCutscene()
        {
            if (gameplay3DEnvironment != null) gameplay3DEnvironment.SetActive(false);
            if (deskUIOverlay != null) deskUIOverlay.SetActive(false);

            if (videoOverlayCanvasGroup != null)
            {
                videoOverlayCanvasGroup.alpha = 1.0f;
                videoOverlayCanvasGroup.blocksRaycasts = true;
            }

            videoPlayer.Play();
            Debug.Log("[VAK CutsceneManager] Playing Isekai Opening Cinematic...");
        }

        private void HandleVideoEnd(VideoPlayer vp)
        {
            Debug.Log("[VAK CutsceneManager] Opening Cinematic completed naturally.");
            StartCoroutine(TransitionTo3DGameplay());
        }

        public void SkipCutscene()
        {
            Debug.Log("[VAK CutsceneManager] Opening Cinematic skipped by player.");
            videoPlayer.Stop();
            StartCoroutine(TransitionTo3DGameplay());
        }

        private IEnumerator TransitionTo3DGameplay()
        {
            float elapsed = 0f;
            float startAlpha = videoOverlayCanvasGroup != null ? videoOverlayCanvasGroup.alpha : 1f;

            // Activate gameplay environment during fade
            if (gameplay3DEnvironment != null) gameplay3DEnvironment.SetActive(true);

            while (elapsed < fadeDuration)
            {
                elapsed += Time.deltaTime;
                float t = elapsed / fadeDuration;
                if (videoOverlayCanvasGroup != null)
                {
                    videoOverlayCanvasGroup.alpha = Mathf.Lerp(startAlpha, 0f, t);
                }
                yield return null;
            }

            if (videoOverlayCanvasGroup != null)
            {
                videoOverlayCanvasGroup.alpha = 0f;
                videoOverlayCanvasGroup.blocksRaycasts = false;
                videoOverlayCanvasGroup.gameObject.SetActive(false);
            }

            // Enable 3D Cartographer UI overlay
            if (deskUIOverlay != null)
            {
                deskUIOverlay.SetActive(true);
            }

            OnCutsceneFinished?.Invoke();
            Debug.Log("[VAK CutsceneManager] Transitioned smoothly to 3D World Scene.");
        }
    }
}
