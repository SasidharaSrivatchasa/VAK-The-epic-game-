#pragma once

#include "CoreMinimal.h"
#include "GameFramework/Actor.h"
#include "VakWorldSetupActor.generated.h"

class UDirectionalLightComponent;
class USkyLightComponent;
class USkyAtmosphereComponent;
class UExponentialHeightFogComponent;
class UVolumetricCloudComponent;
class UStaticMeshComponent;
class UPostProcessComponent;

/**
 * AVakWorldSetupActor
 *
 * Drop-in actor that constructs the entire photorealistic 3D environment
 * from C++ when placed in a level. Creates:
 *   - Directional Sun Light with Lumen HWRT
 *   - Sky Atmosphere (Rayleigh/Mie scattering)
 *   - Volumetric Clouds
 *   - Exponential Height Fog
 *   - Sky Light (ambient fill from atmosphere)
 *   - Ground Plane (massive static mesh plane as terrain placeholder)
 *   - Post-Process Volume (bloom, exposure, color grading)
 *
 * Place this ONE actor in your map and everything else is set up automatically.
 * Replace the ground plane with a real Landscape + PCG foliage when ready.
 */
UCLASS()
class VAK_API AVakWorldSetupActor : public AActor
{
	GENERATED_BODY()

public:
	AVakWorldSetupActor();

protected:
	virtual void BeginPlay() override;

public:
	virtual void Tick(float DeltaTime) override;

	// ────────────────────────────────────────────────────
	// Sun Light
	// ────────────────────────────────────────────────────

	UPROPERTY(VisibleAnywhere, BlueprintReadOnly, Category = "VAK|World|Sun")
	TObjectPtr<UDirectionalLightComponent> SunLight;

	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "VAK|World|Sun")
	float SunIntensity = 10.0f;

	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "VAK|World|Sun")
	FLinearColor SunColor = FLinearColor(1.0f, 0.95f, 0.85f);

	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "VAK|World|Sun")
	float SunElevationAngle = -50.0f;

	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "VAK|World|Sun")
	float SunAzimuth = 45.0f;

	/** Speed of day-night cycle (degrees per second, 0 = static sun) */
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "VAK|World|Sun")
	float DayNightCycleSpeed = 0.0f;

	// ────────────────────────────────────────────────────
	// Sky Atmosphere
	// ────────────────────────────────────────────────────

	UPROPERTY(VisibleAnywhere, BlueprintReadOnly, Category = "VAK|World|Sky")
	TObjectPtr<USkyAtmosphereComponent> SkyAtmosphere;

	// ────────────────────────────────────────────────────
	// Volumetric Clouds
	// ────────────────────────────────────────────────────

	UPROPERTY(VisibleAnywhere, BlueprintReadOnly, Category = "VAK|World|Clouds")
	TObjectPtr<UVolumetricCloudComponent> VolumetricClouds;

	// ────────────────────────────────────────────────────
	// Sky Light (Ambient)
	// ────────────────────────────────────────────────────

	UPROPERTY(VisibleAnywhere, BlueprintReadOnly, Category = "VAK|World|AmbientLight")
	TObjectPtr<USkyLightComponent> SkyLight;

	// ────────────────────────────────────────────────────
	// Exponential Height Fog
	// ────────────────────────────────────────────────────

	UPROPERTY(VisibleAnywhere, BlueprintReadOnly, Category = "VAK|World|Fog")
	TObjectPtr<UExponentialHeightFogComponent> HeightFog;

	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "VAK|World|Fog")
	float FogDensity = 0.005f;

	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "VAK|World|Fog")
	FLinearColor FogInscatteringColor = FLinearColor(0.18f, 0.3f, 0.55f);

	// ────────────────────────────────────────────────────
	// Ground Plane (Placeholder Terrain)
	// ────────────────────────────────────────────────────

	UPROPERTY(VisibleAnywhere, BlueprintReadOnly, Category = "VAK|World|Terrain")
	TObjectPtr<UStaticMeshComponent> GroundPlane;

	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "VAK|World|Terrain")
	FLinearColor GroundColor = FLinearColor(0.15f, 0.45f, 0.12f);

	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "VAK|World|Terrain")
	float GroundPlaneScale = 5000.0f;

	// ────────────────────────────────────────────────────
	// Post Process
	// ────────────────────────────────────────────────────

	UPROPERTY(VisibleAnywhere, BlueprintReadOnly, Category = "VAK|World|PostProcess")
	TObjectPtr<UPostProcessComponent> PostProcess;

	// ────────────────────────────────────────────────────
	// Theme Switching (driven by Poneglyph unsealings)
	// ────────────────────────────────────────────────────

	UFUNCTION(BlueprintCallable, Category = "VAK|World")
	void ApplyTheme(FName ThemeName);

private:
	float TimeAccumulator = 0.0f;
};
