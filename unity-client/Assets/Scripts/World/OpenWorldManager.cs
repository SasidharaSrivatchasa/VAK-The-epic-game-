using UnityEngine;

namespace VAK.World
{
    public class OpenWorldManager : MonoBehaviour
    {
        [Header("AAA Open World Lighting & Atmosphere")]
        [SerializeField] private Light sunDirectionalLight;
        [SerializeField] private float dayCycleDurationMinutes = 24f;
        [SerializeField] private Color daySunColor = new Color(1.0f, 0.95f, 0.8f);
        [SerializeField] private Color nightSunColor = new Color(0.1f, 0.15f, 0.35f);

        [Header("Bioluminescent Pandora Particle VFX")]
        [SerializeField] private ParticleSystem bioluminescentSporeVFX;
        [SerializeField] private ParticleSystem runicAtmosphereDust;

        [Header("World Regions & Monuments")]
        [SerializeField] private Transform shrineOfSolTransform;
        [SerializeField] private GameObject guardianKaitoNPC;

        private float _timeOfDayRatio;

        private void Start()
        {
            if (bioluminescentSporeVFX != null) bioluminescentSporeVFX.Play();
            if (runicAtmosphereDust != null) runicAtmosphereDust.Play();
            Debug.Log("[VAK OpenWorldManager] Initialized High-Fidelity Bioluminescent 3D Environment.");
        }

        private void Update()
        {
            RotateSunCycle();
        }

        private void RotateSunCycle()
        {
            if (sunDirectionalLight == null) return;

            float rotationSpeed = 360f / (dayCycleDurationMinutes * 60f);
            sunDirectionalLight.transform.Rotate(Vector3.right, rotationSpeed * Time.deltaTime);

            // Interpolate light intensity and color based on sun angle
            float sunAngle = sunDirectionalLight.transform.eulerAngles.x;
            bool isDay = sunAngle > 0 && sunAngle < 180;

            sunDirectionalLight.color = Color.Lerp(nightSunColor, daySunColor, isDay ? 1.0f : 0.2f);
            RenderSettings.ambientLight = isDay ? new Color(0.3f, 0.35f, 0.45f) : new Color(0.05f, 0.08f, 0.18f);
        }
    }
}
