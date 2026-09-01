#include "World/VakWorldSetupActor.h"
#include "VAK.h"
#include "Components/DirectionalLightComponent.h"
#include "Components/SkyLightComponent.h"
#include "Components/SkyAtmosphereComponent.h"
#include "Components/ExponentialHeightFogComponent.h"
#include "Components/VolumetricCloudComponent.h"
#include "Components/StaticMeshComponent.h"
#include "Components/PostProcessComponent.h"
#include "Engine/StaticMesh.h"
#include "UObject/ConstructorHelpers.h"
#include "Materials/MaterialInstanceDynamic.h"

AVakWorldSetupActor::AVakWorldSetupActor()
{
	PrimaryActorTick.bCanEverTick = true;

	// Root
	USceneComponent* Root = CreateDefaultSubobject<USceneComponent>(TEXT("Root"));
	SetRootComponent(Root);

	// ═══════════════════════════════════════════════════
	// 1. DIRECTIONAL SUN LIGHT (Lumen Hardware Ray Traced)
	// ═══════════════════════════════════════════════════
	SunLight = CreateDefaultSubobject<UDirectionalLightComponent>(TEXT("SunLight"));
	SunLight->SetupAttachment(Root);
	SunLight->SetIntensity(SunIntensity);
	SunLight->SetLightColor(SunColor);
	SunLight->SetRelativeRotation(FRotator(SunElevationAngle, SunAzimuth, 0.0f));
	SunLight->bEnableLightShaftOcclusion = true;
	SunLight->bEnableLightShaftBloom = true;
	SunLight->LightShaftOverrideDirection = FVector(0.0f, 0.0f, -1.0f);
	SunLight->SetAtmosphereSunLight(true);
	SunLight->SetCastShadows(true);
	SunLight->SetShadowAmount(1.0f);
	// UE5 will automatically use Virtual Shadow Maps because of DefaultEngine.ini config

	// ═══════════════════════════════════════════════════
	// 2. SKY ATMOSPHERE (Rayleigh + Mie Scattering)
	// ═══════════════════════════════════════════════════
	SkyAtmosphere = CreateDefaultSubobject<USkyAtmosphereComponent>(TEXT("SkyAtmosphere"));
	SkyAtmosphere->SetupAttachment(Root);
	// Default UE5 Earth-like atmosphere settings are excellent
	// We keep them for photorealistic sky rendering

	// ═══════════════════════════════════════════════════
	// 3. VOLUMETRIC CLOUDS
	// ═══════════════════════════════════════════════════
	VolumetricClouds = CreateDefaultSubobject<UVolumetricCloudComponent>(TEXT("VolumetricClouds"));
	VolumetricClouds->SetupAttachment(Root);
	VolumetricClouds->SetLayerBottomAltitude(5.0f);    // km
	VolumetricClouds->SetLayerHeight(10.0f);            // km
	VolumetricClouds->SetTracingStartMaxDistance(350.0f); // km max render distance

	// ═══════════════════════════════════════════════════
	// 4. SKY LIGHT (Ambient fill from atmosphere)
	// ═══════════════════════════════════════════════════
	SkyLight = CreateDefaultSubobject<USkyLightComponent>(TEXT("SkyLight"));
	SkyLight->SetupAttachment(Root);
	SkyLight->SetIntensity(1.5f);
	SkyLight->bRealTimeCapture = true;
	SkyLight->bLowerHemisphereIsBlack = false;

	// ═══════════════════════════════════════════════════
	// 5. EXPONENTIAL HEIGHT FOG
	// ═══════════════════════════════════════════════════
	HeightFog = CreateDefaultSubobject<UExponentialHeightFogComponent>(TEXT("HeightFog"));
	HeightFog->SetupAttachment(Root);
	HeightFog->SetFogDensity(FogDensity);
	HeightFog->SetFogHeightFalloff(0.2f);
	HeightFog->SetFogInscatteringColor(FogInscatteringColor);
	HeightFog->SetFogMaxOpacity(0.75f);
	HeightFog->SetVolumetricFog(true);
	HeightFog->SetVolumetricFogScatteringDistribution(0.2f);
	HeightFog->SetVolumetricFogExtinctionScale(1.0f);

	// ═══════════════════════════════════════════════════
	// 6. GROUND PLANE (Placeholder for Landscape terrain)
	// ═══════════════════════════════════════════════════
	GroundPlane = CreateDefaultSubobject<UStaticMeshComponent>(TEXT("GroundPlane"));
	GroundPlane->SetupAttachment(Root);

	static ConstructorHelpers::FObjectFinder<UStaticMesh> PlaneMeshFinder(
		TEXT("/Engine/BasicShapes/Plane.Plane"));
	if (PlaneMeshFinder.Succeeded())
	{
		GroundPlane->SetStaticMesh(PlaneMeshFinder.Object);
		GroundPlane->SetRelativeScale3D(FVector(GroundPlaneScale, GroundPlaneScale, 1.0f));
		GroundPlane->SetRelativeLocation(FVector(0.0f, 0.0f, 0.0f));
		GroundPlane->SetCollisionEnabled(ECollisionEnabled::QueryAndPhysics);
		GroundPlane->SetCollisionResponseToAllChannels(ECR_Block);
		GroundPlane->CastShadow = false;
		GroundPlane->bReceivesDecals = true;
	}

	// ═══════════════════════════════════════════════════
	// 7. POST PROCESS VOLUME (Global — Infinite Extent)
	// ═══════════════════════════════════════════════════
	PostProcess = CreateDefaultSubobject<UPostProcessComponent>(TEXT("PostProcess"));
	PostProcess->SetupAttachment(Root);

	// Cinematic post-process settings
	PostProcess->Settings.bOverride_BloomIntensity = true;
	PostProcess->Settings.BloomIntensity = 0.7f;

	PostProcess->Settings.bOverride_AutoExposureBias = true;
	PostProcess->Settings.AutoExposureBias = 0.5f;

	PostProcess->Settings.bOverride_AutoExposureMinBrightness = true;
	PostProcess->Settings.AutoExposureMinBrightness = 0.03f;

	PostProcess->Settings.bOverride_AutoExposureMaxBrightness = true;
	PostProcess->Settings.AutoExposureMaxBrightness = 8.0f;

	PostProcess->Settings.bOverride_VignetteIntensity = true;
	PostProcess->Settings.VignetteIntensity = 0.35f;

	PostProcess->Settings.bOverride_FilmGrainIntensity = true;
	PostProcess->Settings.FilmGrainIntensity = 0.02f;

	PostProcess->Settings.bOverride_MotionBlurAmount = true;
	PostProcess->Settings.MotionBlurAmount = 0.3f;

	PostProcess->Settings.bOverride_MotionBlurMax = true;
	PostProcess->Settings.MotionBlurMax = 3.0f;

	PostProcess->Settings.bOverride_LensFlareIntensity = true;
	PostProcess->Settings.LensFlareIntensity = 0.5f;
}

void AVakWorldSetupActor::BeginPlay()
{
	Super::BeginPlay();

	UE_LOG(LogVAK, Log, TEXT("═══════════════════════════════════════════════════════"));
	UE_LOG(LogVAK, Log, TEXT("  VAK WORLD SETUP ACTOR — ENVIRONMENT CREATED"));
	UE_LOG(LogVAK, Log, TEXT("  ├─ Sun: Intensity=%.1f  Elevation=%.1f°  Azimuth=%.1f°"), SunIntensity, SunElevationAngle, SunAzimuth);
	UE_LOG(LogVAK, Log, TEXT("  ├─ Sky Atmosphere: Rayleigh + Mie Scattering ACTIVE"));
	UE_LOG(LogVAK, Log, TEXT("  ├─ Volumetric Clouds: Layer 5-15km ACTIVE"));
	UE_LOG(LogVAK, Log, TEXT("  ├─ Height Fog: Density=%.4f  Volumetric=ON"), FogDensity);
	UE_LOG(LogVAK, Log, TEXT("  ├─ Sky Light: Real-Time Capture=ON  Intensity=1.5"));
	UE_LOG(LogVAK, Log, TEXT("  ├─ Ground Plane: Scale=%.0f (placeholder for Landscape)"), GroundPlaneScale);
	UE_LOG(LogVAK, Log, TEXT("  └─ Post-Process: Bloom=0.7  Vignette=0.35  Film Grain=0.02"));
	UE_LOG(LogVAK, Log, TEXT("═══════════════════════════════════════════════════════"));

	// Create green ground material at runtime
	UMaterialInstanceDynamic* GroundMat = UMaterialInstanceDynamic::Create(
		GroundPlane->GetMaterial(0), this);
	if (GroundMat)
	{
		GroundMat->SetVectorParameterValue(TEXT("BaseColor"), FLinearColor(GroundColor));
		GroundPlane->SetMaterial(0, GroundMat);
	}

	// Apply default theme
	ApplyTheme(TEXT("DAWN_NEUTRAL"));
}

void AVakWorldSetupActor::Tick(float DeltaTime)
{
	Super::Tick(DeltaTime);

	// Optional day-night cycle
	if (DayNightCycleSpeed > 0.0f && SunLight)
	{
		TimeAccumulator += DeltaTime * DayNightCycleSpeed;
		FRotator SunRot = SunLight->GetRelativeRotation();
		SunRot.Pitch = SunElevationAngle + FMath::Sin(FMath::DegreesToRadians(TimeAccumulator)) * 30.0f;
		SunLight->SetRelativeRotation(SunRot);
	}
}

void AVakWorldSetupActor::ApplyTheme(FName ThemeName)
{
	UE_LOG(LogVAK, Log, TEXT("[VakWorldSetup] Applying theme: %s"), *ThemeName.ToString());

	if (ThemeName == TEXT("SOLAR_DAWN"))
	{
		SunLight->SetLightColor(FLinearColor(1.0f, 0.82f, 0.45f));
		SunLight->SetIntensity(12.0f);
		HeightFog->SetFogDensity(0.012f);
		HeightFog->SetFogInscatteringColor(FLinearColor(0.95f, 0.72f, 0.28f));
	}
	else if (ThemeName == TEXT("TEMPEST_CYAN"))
	{
		SunLight->SetLightColor(FLinearColor(0.15f, 0.88f, 1.0f));
		SunLight->SetIntensity(6.0f);
		HeightFog->SetFogDensity(0.022f);
		HeightFog->SetFogInscatteringColor(FLinearColor(0.08f, 0.82f, 0.92f));
	}
	else if (ThemeName == TEXT("SHADOW_VOID"))
	{
		SunLight->SetLightColor(FLinearColor(0.55f, 0.18f, 0.88f));
		SunLight->SetIntensity(4.0f);
		HeightFog->SetFogDensity(0.038f);
		HeightFog->SetFogInscatteringColor(FLinearColor(0.42f, 0.08f, 0.82f));
	}
	else // DAWN_NEUTRAL
	{
		SunLight->SetLightColor(SunColor);
		SunLight->SetIntensity(SunIntensity);
		HeightFog->SetFogDensity(FogDensity);
		HeightFog->SetFogInscatteringColor(FogInscatteringColor);
	}

	// Recapture sky light after changing atmosphere
	if (SkyLight)
	{
		SkyLight->RecaptureSky();
	}
}
