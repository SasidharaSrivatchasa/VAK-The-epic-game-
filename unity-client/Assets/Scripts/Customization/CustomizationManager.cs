using System;
using UnityEngine;

namespace VAK.Customization
{
    public enum ElementAttunement
    {
        LIGHT,
        FIRE,
        WIND,
        VOID
    }

    [Serializable]
    public class CharacterSkinData
    {
        public string skinId = "skin_novice_solaria";
        public string skinName = "Solaria Novice Robes";
        public ElementAttunement element = ElementAttunement.LIGHT;
        public Color auraGlowColor = new Color(0.22f, 0.74f, 0.97f); // #38bdf8
    }

    public class CustomizationManager : MonoBehaviour
    {
        [Header("Active Character Customization")]
        [SerializeField] private CharacterSkinData activeSkin = new CharacterSkinData();

        [Header("3D Player Character Renderers")]
        [SerializeField] private SkinnedMeshRenderer characterMeshRenderer;
        [SerializeField] private ParticleSystem characterAuraVFX;

        public static CustomizationManager Instance { get; private set; }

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

        private void Start()
        {
            ApplyCustomization(activeSkin);
        }

        public void ApplyCustomization(CharacterSkinData newSkin)
        {
            activeSkin = newSkin;
            Debug.Log($"[VAK CustomizationManager] Applied Skin: {newSkin.skinName} | Element: {newSkin.element}");

            if (characterAuraVFX != null)
            {
                var main = characterAuraVFX.main;
                main.startColor = newSkin.auraGlowColor;
            }

            if (characterMeshRenderer != null && characterMeshRenderer.material != null)
            {
                characterMeshRenderer.material.SetColor("_EmissionColor", newSkin.auraGlowColor);
            }
        }

        public void UnlockRewardSkin(string skinName)
        {
            Debug.Log($"[VAK CustomizationManager] Unlocked Dynamic Reward Skin: {skinName}!");
            // Auto equip new reward skin
            activeSkin.skinName = skinName;
            ApplyCustomization(activeSkin);
        }
    }
}
