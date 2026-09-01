#pragma once

#include "CoreMinimal.h"
#include "GameFramework/Actor.h"
#include "VakMaterialLibrary.generated.h"

class UMaterialInterface;
class UMaterialInstanceDynamic;

/**
 * FVakSubstrateMaterialLayer
 * Defines one layer in a multi-layer Substrate landscape material.
 */
USTRUCT(BlueprintType)
struct FVakSubstrateMaterialLayer
{
	GENERATED_BODY()

	UPROPERTY(EditAnywhere, BlueprintReadWrite)
	FName LayerName = TEXT("Grass");

	/** Base color / albedo texture */
	UPROPERTY(EditAnywhere, BlueprintReadWrite)
	TSoftObjectPtr<UTexture2D> AlbedoTexture;

	/** Normal map texture */
	UPROPERTY(EditAnywhere, BlueprintReadWrite)
	TSoftObjectPtr<UTexture2D> NormalTexture;

	/** ORM (Occlusion, Roughness, Metalness) packed texture */
	UPROPERTY(EditAnywhere, BlueprintReadWrite)
	TSoftObjectPtr<UTexture2D> ORMTexture;

	/** Displacement / height map for tessellation */
	UPROPERTY(EditAnywhere, BlueprintReadWrite)
	TSoftObjectPtr<UTexture2D> DisplacementTexture;

	/** UV tiling scale */
	UPROPERTY(EditAnywhere, BlueprintReadWrite)
	float UVScale = 0.01f;

	/** Roughness multiplier */
	UPROPERTY(EditAnywhere, BlueprintReadWrite)
	float Roughness = 0.75f;

	/** Metalness multiplier */
	UPROPERTY(EditAnywhere, BlueprintReadWrite)
	float Metalness = 0.0f;

	/** Height blend sharpness (higher = sharper terrain transitions) */
	UPROPERTY(EditAnywhere, BlueprintReadWrite)
	float BlendSharpness = 0.85f;
};

/**
 * AVakMaterialLibrary
 * 
 * Centralized material and shader configuration for the VAK open world.
 * Defines Substrate multi-layer landscape materials, water shaders,
 * emissive Poneglyph rune materials, and atmospheric post-process profiles.
 * 
 * Substrate Landscape Layers:
 *   Layer 0: Lush grass (Sacred Valley floor)
 *   Layer 1: Wet river mud / sand (riverbanks)
 *   Layer 2: Rocky granite (mountain faces)
 *   Layer 3: Snow / ice (mountain peaks)
 *   Layer 4: Obsidian volcanic glass (Void Wasteland)
 *   Layer 5: Ancient carved stone (ruin surfaces)
 * 
 * Water Material:
 *   - Translucent depth-based absorption
 *   - Animated wave normal scrolling
 *   - Underwater caustic light projection
 *   - Foam at shoreline collision
 * 
 * Poneglyph Rune Material:
 *   - Emissive animated glow with 432Hz sine pulse
 *   - Fresnel rim highlight
 *   - Parallax occlusion carved relief depth
 */
UCLASS()
class VAK_API AVakMaterialLibrary : public AActor
{
	GENERATED_BODY()

public:
	AVakMaterialLibrary();

protected:
	virtual void BeginPlay() override;

public:
	// ────────────────────────────────────────────────────
	// Substrate Landscape Layers
	// ────────────────────────────────────────────────────

	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "VAK|Materials|Landscape")
	TArray<FVakSubstrateMaterialLayer> LandscapeLayers;

	// ────────────────────────────────────────────────────
	// Water Material Configuration
	// ────────────────────────────────────────────────────

	/** Base water material to create dynamic instances from */
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "VAK|Materials|Water")
	TObjectPtr<UMaterialInterface> WaterBaseMaterial;

	/** Deep water absorption color (dark teal) */
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "VAK|Materials|Water")
	FLinearColor DeepWaterColor = FLinearColor(0.02f, 0.15f, 0.22f);

	/** Shallow water absorption color (bright cyan) */
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "VAK|Materials|Water")
	FLinearColor ShallowWaterColor = FLinearColor(0.1f, 0.65f, 0.75f);

	/** Wave normal scroll speed */
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "VAK|Materials|Water")
	float WaveScrollSpeed = 0.04f;

	/** Caustic intensity */
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "VAK|Materials|Water")
	float CausticIntensity = 2.5f;

	// ────────────────────────────────────────────────────
	// Poneglyph Rune Material
	// ────────────────────────────────────────────────────

	/** Base Poneglyph obsidian material */
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "VAK|Materials|Poneglyph")
	TObjectPtr<UMaterialInterface> PoneglyphBaseMaterial;

	/** Rune emissive glow intensity (pulsates at 432Hz visual rhythm) */
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "VAK|Materials|Poneglyph")
	float RuneEmissiveStrength = 15.0f;

	/** Parallax occlusion depth for carved rune relief */
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "VAK|Materials|Poneglyph")
	float RuneParallaxDepth = 0.08f;

	// ────────────────────────────────────────────────────
	// Hero Character Materials
	// ────────────────────────────────────────────────────

	/** Armor breastplate material (dark metallic) */
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "VAK|Materials|Hero")
	TObjectPtr<UMaterialInterface> ArmorMaterial;

	/** Silk cape material (emissive-tinted, cloth simulation) */
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "VAK|Materials|Hero")
	TObjectPtr<UMaterialInterface> CapeMaterial;

	/** Katana blade material (high metalness, emissive edge) */
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "VAK|Materials|Hero")
	TObjectPtr<UMaterialInterface> KatanaBladeMaterial;

	/** Skin material (subsurface scattering for realistic flesh) */
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "VAK|Materials|Hero")
	TObjectPtr<UMaterialInterface> SkinMaterial;

	// ────────────────────────────────────────────────────
	// Runtime Material Instance Management
	// ────────────────────────────────────────────────────

	/** Creates a dynamic material instance for Poneglyph runes with custom emissive color */
	UFUNCTION(BlueprintCallable, Category = "VAK|Materials")
	UMaterialInstanceDynamic* CreatePoneglyphRuneMaterial(FLinearColor EmissiveColor);

	/** Creates a dynamic water material instance with custom depth colors */
	UFUNCTION(BlueprintCallable, Category = "VAK|Materials")
	UMaterialInstanceDynamic* CreateWaterMaterial(FLinearColor DeepColor, FLinearColor ShallowColor);

private:
	void InitializeDefaultLandscapeLayers();
};
