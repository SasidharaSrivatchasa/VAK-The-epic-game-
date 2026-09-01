#include "World/VakLandscapeManager.h"
#include "VAK.h"
#include "NiagaraComponent.h"
#include "NiagaraFunctionLibrary.h"
#include "Engine/ExponentialHeightFog.h"
#include "Components/ExponentialHeightFogComponent.h"
#include "Engine/DirectionalLight.h"
#include "Components/DirectionalLightComponent.h"
#include "Kismet/GameplayStatics.h"

AVakLandscapeManager::AVakLandscapeManager()
{
	PrimaryActorTick.bCanEverTick = true;

	USceneComponent* Root = CreateDefaultSubobject<USceneComponent>(TEXT("Root"));
	SetRootComponent(Root);
}

void AVakLandscapeManager::BeginPlay()
{
	Super::BeginPlay();

	UE_LOG(LogVAK, Log, TEXT("════════════════════════════════════════════════════════"));
	UE_LOG(LogVAK, Log, TEXT("  VAK LANDSCAPE MANAGER — WORLD GENERATION INITIATED"));
	UE_LOG(LogVAK, Log, TEXT("════════════════════════════════════════════════════════"));
	UE_LOG(LogVAK, Log, TEXT("  ├─ World Extent: %.0f x %.0f x %.0f cm"), WorldExtent.X, WorldExtent.Y, WorldExtent.Z);
	UE_LOG(LogVAK, Log, TEXT("  ├─ Biome Zones: Sacred Valley, Mountain Range, Ancient Forest, Void Wasteland"));
	UE_LOG(LogVAK, Log, TEXT("  ├─ Foliage Cap: %d instances/cell  |  Grass LOD: %.0f cm  |  Tree LOD: %.0f cm"),
		MaxFoliageInstancesPerCell, GrassDrawDistance, TreeDrawDistance);
	UE_LOG(LogVAK, Log, TEXT("  ├─ River: Width=%.0f cm  |  Depth=%.0f cm  |  Flow=%.0f cm/s"),
		RiverWidth, RiverDepth, RiverFlowSpeed);
	UE_LOG(LogVAK, Log, TEXT("  └─ Nanite Virtual Geometry: ACTIVE — infinite polygon density"));

	// Spawn bioluminescent spore particles across the Sacred Valley
	if (BioluminescentSporesSystem)
	{
		ActiveSporesComp = UNiagaraFunctionLibrary::SpawnSystemAtLocation(
			GetWorld(),
			BioluminescentSporesSystem,
			SacredValleyCenter + FVector(0.0f, 0.0f, 200.0f),
			FRotator::ZeroRotator,
			FVector(20.0f),  // Large scale to cover the valley
			true,
			true
		);
		UE_LOG(LogVAK, Log, TEXT("  ✦ Bioluminescent spores spawned in Sacred Valley."));
	}

	// Spawn firefly particles near the river
	if (FireflySystem)
	{
		ActiveFireflyComp = UNiagaraFunctionLibrary::SpawnSystemAtLocation(
			GetWorld(),
			FireflySystem,
			SacredValleyCenter + FVector(500.0f, 0.0f, 100.0f),
			FRotator::ZeroRotator,
			FVector(15.0f),
			true,
			true
		);
		UE_LOG(LogVAK, Log, TEXT("  ✦ Firefly ambient particles spawned near river."));
	}

	// Apply initial neutral atmosphere
	ApplyCosmicAtmosphere(TEXT("DAWN_NEUTRAL"));
}

void AVakLandscapeManager::Tick(float DeltaTime)
{
	Super::Tick(DeltaTime);

	// Slow time-of-day sun rotation (full cycle = ~30 minutes of gameplay)
	SunAngle += DeltaTime * 0.2f; // 0.2 degrees per second

	TArray<AActor*> Lights;
	UGameplayStatics::GetAllActorsOfClass(GetWorld(), ADirectionalLight::StaticClass(), Lights);
	for (AActor* Light : Lights)
	{
		if (ADirectionalLight* Sun = Cast<ADirectionalLight>(Light))
		{
			FRotator SunRot = Sun->GetActorRotation();
			SunRot.Pitch = -45.0f + FMath::Sin(FMath::DegreesToRadians(SunAngle)) * 30.0f;
			Sun->SetActorRotation(SunRot);
		}
	}
}

FName AVakLandscapeManager::GetBiomeAtLocation(FVector WorldLocation) const
{
	// Determine biome based on distance to biome centers
	float DistToValley = FVector::Dist2D(WorldLocation, SacredValleyCenter);
	float DistToMountain = FVector::Dist2D(WorldLocation, MountainRangeCenter);
	float DistToForest = FVector::Dist2D(WorldLocation, AncientForestCenter);
	float DistToVoid = FVector::Dist2D(WorldLocation, VoidWastelandCenter);

	float MinDist = FMath::Min({DistToValley, DistToMountain, DistToForest, DistToVoid});

	if (MinDist == DistToValley) return TEXT("SACRED_VALLEY");
	if (MinDist == DistToMountain) return TEXT("MOUNTAIN_RANGE");
	if (MinDist == DistToForest) return TEXT("ANCIENT_FOREST");
	return TEXT("VOID_WASTELAND");
}

void AVakLandscapeManager::ApplyCosmicAtmosphere(FName ThemeName)
{
	UE_LOG(LogVAK, Log, TEXT("[AVakLandscapeManager] Applying cosmic atmosphere: %s"), *ThemeName.ToString());

	// Configure exponential height fog
	TArray<AActor*> FogActors;
	UGameplayStatics::GetAllActorsOfClass(GetWorld(), AExponentialHeightFog::StaticClass(), FogActors);

	for (AActor* FogActor : FogActors)
	{
		if (AExponentialHeightFog* Fog = Cast<AExponentialHeightFog>(FogActor))
		{
			UExponentialHeightFogComponent* FC = Fog->GetComponent();
			if (!FC) continue;

			if (ThemeName == TEXT("DAWN_NEUTRAL"))
			{
				// Serene twilight with subtle blue fog — peaceful Sacred Valley
				FC->SetFogDensity(0.008f);
				FC->SetFogHeightFalloff(0.2f);
				FC->SetFogInscatteringColor(FLinearColor(0.18f, 0.3f, 0.55f));
				FC->SetFogMaxOpacity(0.72f);
			}
			else if (ThemeName == TEXT("SOLAR_DAWN"))
			{
				// Warm amber sunrise washing over the mountains
				FC->SetFogDensity(0.012f);
				FC->SetFogHeightFalloff(0.15f);
				FC->SetFogInscatteringColor(FLinearColor(0.95f, 0.72f, 0.28f));
				FC->SetFogMaxOpacity(0.82f);
			}
			else if (ThemeName == TEXT("TEMPEST_CYAN"))
			{
				// Electrified teal storm, lightning flickers, heavy atmosphere
				FC->SetFogDensity(0.022f);
				FC->SetFogHeightFalloff(0.1f);
				FC->SetFogInscatteringColor(FLinearColor(0.08f, 0.82f, 0.92f));
				FC->SetFogMaxOpacity(0.9f);
			}
			else if (ThemeName == TEXT("SHADOW_VOID"))
			{
				// Oppressive violet darkness — Void Poneglyph unsealed
				FC->SetFogDensity(0.038f);
				FC->SetFogHeightFalloff(0.08f);
				FC->SetFogInscatteringColor(FLinearColor(0.42f, 0.08f, 0.82f));
				FC->SetFogMaxOpacity(0.95f);
			}
		}
	}

	// Configure sun color per theme
	TArray<AActor*> Lights;
	UGameplayStatics::GetAllActorsOfClass(GetWorld(), ADirectionalLight::StaticClass(), Lights);
	for (AActor* Light : Lights)
	{
		if (ADirectionalLight* Sun = Cast<ADirectionalLight>(Light))
		{
			UDirectionalLightComponent* LC = Sun->GetComponent();
			if (!LC) continue;

			if (ThemeName == TEXT("DAWN_NEUTRAL"))
			{
				LC->SetLightColor(FLinearColor(0.95f, 0.92f, 0.85f));
				LC->SetIntensity(8.0f);
			}
			else if (ThemeName == TEXT("SOLAR_DAWN"))
			{
				LC->SetLightColor(FLinearColor(1.0f, 0.8f, 0.4f));
				LC->SetIntensity(12.0f);
			}
			else if (ThemeName == TEXT("TEMPEST_CYAN"))
			{
				LC->SetLightColor(FLinearColor(0.15f, 0.88f, 1.0f));
				LC->SetIntensity(6.0f);
			}
			else if (ThemeName == TEXT("SHADOW_VOID"))
			{
				LC->SetLightColor(FLinearColor(0.55f, 0.18f, 0.88f));
				LC->SetIntensity(4.0f);
			}
		}
	}
}
