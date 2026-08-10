using System;
using UnityEngine;
using VAK.Models;

namespace VAK.Companion
{
    public class VaniCompanionController : MonoBehaviour
    {
        [Header("3D Follow & Floating Animation")]
        [SerializeField] private Transform playerTransform;
        [SerializeField] private Vector3 followOffset = new Vector3(1.2f, 1.8f, 0.8f);
        [SerializeField] private float followSmoothSpeed = 5.0f;
        [SerializeField] private float floatAmplitude = 0.25f;
        [SerializeField] private float floatFrequency = 2.0f;

        [Header("VANI Spirit Visuals & Aura Particles")]
        [SerializeField] private MeshRenderer vaniOrbRenderer;
        [SerializeField] private ParticleSystem auraParticleSystem;
        [SerializeField] private Light companionPointLight;

        public static VaniCompanionController Instance { get; private set; }

        public event Action<string, string> OnVaniSpeechTriggered; // (TeluguSpeech, Emotion)

        private void Awake()
        {
            if (Instance == null)
            {
                Instance = this;
            }
            else
            {
                Destroy(gameObject);
            }
        }

        private void Update()
        {
            FollowPlayerSmoothly();
        }

        private void FollowPlayerSmoothly()
        {
            if (playerTransform == null) return;

            Vector3 targetPosition = playerTransform.position + playerTransform.TransformDirection(followOffset);
            
            // Add vertical floating sine wave
            float hoverY = Mathf.Sin(Time.time * floatFrequency) * floatAmplitude;
            targetPosition.y += hoverY;

            transform.position = Vector3.Lerp(transform.position, targetPosition, Time.deltaTime * followSmoothSpeed);

            // Always face towards player gently
            transform.LookAt(playerTransform.position + Vector3.up * 1.5f);
        }

        public void ProcessVaniGuidance(string speechTe, string speechEn, string emotion, string auraHexColor)
        {
            Debug.Log($"[VAK VANI Companion] Speaking Telugu: {speechTe} | Emotion: {emotion}");

            // Update companion aura light and particle colors dynamically
            if (ColorUtility.TryParseHtmlString(auraHexColor, out Color newColor))
            {
                if (companionPointLight != null) companionPointLight.color = newColor;
                if (vaniOrbRenderer != null) vaniOrbRenderer.material.SetColor("_EmissiveColor", newColor);
            }

            // Play celebratory aura particle burst if emotion is JOY
            if (emotion == "JOY" && auraParticleSystem != null)
            {
                auraParticleSystem.Play();
            }

            OnVaniSpeechTriggered?.Invoke(speechTe, emotion);
        }
    }
}
