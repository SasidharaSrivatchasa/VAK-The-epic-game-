#pragma once

#include "CoreMinimal.h"
#include "GameFramework/Actor.h"
#include "VakLandscapeManager.generated.h"

class ALandscapeProxy;
class UMaterialInterface;
class UNiagaraComponent;
class UNiagaraSystem;

/**
 * AVakLandscapeManager
 * 
 * Controls the photorealistic open-world terrain composition:
 *   - Multi-layer Substrate landscape material (grass, rock, sand, snow)
 *   - Mountain range heightfield generation
 *   - River water body placement and flow direction
 *   - Foliage spawning (trees, bushes, grass clusters)
 *   - Atmospheric volumetric fog per biome zone
 *   - Dynamic time-of-day lighting linked to Poneglyph state
 * 
 * Design Reference:
 *   Avatar: Frontiers of Pandora — bioluminescent jungle valleys
 *   Black Myth: Wukong — dense Chinese mountain forests
 *   GTA V — seamless urban-to-wilderness terrain streaming
 */
UCLASS()
class VAK_API AVakLandscapeManager : public AActor
{
	GENERATED_BODY()

public:
	AVakLandscapeManager();

protected:
	virtual void BeginPlay() override;

public:
	virtual void Tick(float DeltaTime) override;

	// ────────────────────────────────────────────────────
	// Landscape Configuration
	// ────────────────────────────────────────────────────

	/** Overall world size (cm). Default: 8km x 8km playable area */
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "VAK|Landscape")
	FVector WorldExtent = FVector(800000.0f, 800000.0f, 100000.0f);

	/** Landscape material with multi-layer Substrate blending */
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "VAK|Landscape|Material")
	TObjectPtr<UMaterialInterface> LandscapeMasterMaterial;

	/** River water material — translucent with depth-based scattering */
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "VAK|Landscape|Material")
	TObjectPtr<UMaterialInterface> RiverWaterMaterial;

	// ────────────────────────────────────────────────────
	// Biome Zones
	// ────────────────────────────────────────────────────

	/** Sacred River Valley — spawn point, lush grass, cherry blossoms, flowing water */
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "VAK|Landscape|Biomes")
	FVector SacredValleyCenter = FVector(0.0f, 0.0f, 0.0f);

	/** Mountain Range — towering peaks with snow caps, rocky outcrops */
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "VAK|Landscape|Biomes")
	FVector MountainRangeCenter = FVector(200000.0f, 0.0f, 30000.0f);

	/** Ancient Forest — dense canopy, bioluminescent undergrowth, fog */
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "VAK|Landscape|Biomes")
	FVector AncientForestCenter = FVector(-150000.0f, 100000.0f, 5000.0f);

	/** Void Wasteland — barren obsidian plains, purple lightning, final Elder zone */
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "VAK|Landscape|Biomes")
	FVector VoidWastelandCenter = FVector(0.0f, -200000.0f, 15000.0f);

	// ────────────────────────────────────────────────────
	// Foliage Configuration
	// ────────────────────────────────────────────────────

	/** Maximum foliage instances per cell (Nanite LOD managed) */
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "VAK|Landscape|Foliage")
	int32 MaxFoliageInstancesPerCell = 50000;

	/** Grass draw distance (cm) */
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "VAK|Landscape|Foliage")
	float GrassDrawDistance = 50000.0f;

	/** Tree draw distance (cm) */
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "VAK|Landscape|Foliage")
	float TreeDrawDistance = 150000.0f;

	// ────────────────────────────────────────────────────
	// Atmosphere & Volumetric Fog
	// ────────────────────────────────────────────────────

	/** Global fog density baseline */
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "VAK|Landscape|Atmosphere")
	float BaseFogDensity = 0.008f;

	/** Bioluminescent ambient particle system (Avatar spores) */
	UPROPERTY(EditDefaultsOnly, BlueprintReadOnly, Category = "VAK|Landscape|VFX")
	TObjectPtr<UNiagaraSystem> BioluminescentSporesSystem;

	/** Firefly ambient particle system (Sacred Valley) */
	UPROPERTY(EditDefaultsOnly, BlueprintReadOnly, Category = "VAK|Landscape|VFX")
	TObjectPtr<UNiagaraSystem> FireflySystem;

	/** Volumetric god-ray Niagara system (Mountain Range) */
	UPROPERTY(EditDefaultsOnly, BlueprintReadOnly, Category = "VAK|Landscape|VFX")
	TObjectPtr<UNiagaraSystem> GodRaySystem;

	// ────────────────────────────────────────────────────
	// Water Body Configuration
	// ────────────────────────────────────────────────────

	/** River flow speed (cm/s) */
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "VAK|Landscape|Water")
	float RiverFlowSpeed = 150.0f;

	/** River spline width (cm) */
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "VAK|Landscape|Water")
	float RiverWidth = 1500.0f;

	/** River depth (cm) */
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "VAK|Landscape|Water")
	float RiverDepth = 200.0f;

	/** Water surface wave amplitude */
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "VAK|Landscape|Water")
	float WaveAmplitude = 15.0f;

	// ────────────────────────────────────────────────────
	// Runtime Functions
	// ────────────────────────────────────────────────────

	/** Returns the biome type at a given world location */
	UFUNCTION(BlueprintPure, Category = "VAK|Landscape")
	FName GetBiomeAtLocation(FVector WorldLocation) const;

	/** Shifts the atmosphere to match a specific cosmic theme */
	UFUNCTION(BlueprintCallable, Category = "VAK|Landscape")
	void ApplyCosmicAtmosphere(FName ThemeName);

private:
	/** Runtime Niagara VFX components spawned per biome */
	UPROPERTY()
	TObjectPtr<UNiagaraComponent> ActiveSporesComp;

	UPROPERTY()
	TObjectPtr<UNiagaraComponent> ActiveFireflyComp;

	/** Time-of-day sun angle accumulator */
	float SunAngle = 0.0f;
};
