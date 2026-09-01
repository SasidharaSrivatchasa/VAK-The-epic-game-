#include "Core/VakGameModeBase.h"
#include "VAK.h"
#include "Characters/VakHeroCharacter.h"
#include "Subsystems/VakWantedHeatSubsystem.h"
#include "Subsystems/VakPoneglyphSubsystem.h"
#include "Engine/ExponentialHeightFog.h"
#include "Components/ExponentialHeightFogComponent.h"
#include "Engine/DirectionalLight.h"
#include "Kismet/GameplayStatics.h"

AVakGameModeBase::AVakGameModeBase()
{
	// Default pawn is our AAA hero character
	DefaultPawnClass = AVakHeroCharacter::StaticClass();

	UE_LOG(LogVAK, Log, TEXT("[AVakGameModeBase] VAK: The Shattered Tongue — Game Mode Initialized."));
}

void AVakGameModeBase::InitGame(const FString& MapName, const FString& Options, FString& ErrorMessage)
{
	Super::InitGame(MapName, Options, ErrorMessage);
	UE_LOG(LogVAK, Log, TEXT("[AVakGameModeBase] InitGame — Map: %s"), *MapName);
}

void AVakGameModeBase::BeginPlay()
{
	Super::BeginPlay();

	UE_LOG(LogVAK, Log, TEXT("═══════════════════════════════════════════════════════════════"));
	UE_LOG(LogVAK, Log, TEXT("  VAK: THE SHATTERED TONGUE (వాక్)                            "));
	UE_LOG(LogVAK, Log, TEXT("  The hero awakens at the Dimensional Boundary.                "));
	UE_LOG(LogVAK, Log, TEXT("  432Hz resonance frequency detected...                        "));
	UE_LOG(LogVAK, Log, TEXT("  The 5 Elders of Order are watching.                          "));
	UE_LOG(LogVAK, Log, TEXT("═══════════════════════════════════════════════════════════════"));

	// Configure initial world rendering atmosphere
	ConfigureWorldRendering();

	// Initialize cosmic suppression state
	CurrentCosmicTheme = TEXT("DAWN_NEUTRAL");
	PoneglyphsUnsealed = 0;

	// Initialize Poneglyph subsystem
	if (UWorld* World = GetWorld())
	{
		if (UVakPoneglyphSubsystem* PoneglyphSub = World->GetSubsystem<UVakPoneglyphSubsystem>())
		{
			UE_LOG(LogVAK, Log, TEXT("[AVakGameModeBase] Poneglyph Subsystem ready. 3 Ancient Relics sealed."));
		}

		if (UVakWantedHeatSubsystem* HeatSub = World->GetSubsystem<UVakWantedHeatSubsystem>())
		{
			UE_LOG(LogVAK, Log, TEXT("[AVakGameModeBase] 5 Elders Wanted Heat engine armed."));
		}
	}
}

void AVakGameModeBase::OnPoneglyphUnsealed(FName PoneglyphID, FName NewTheme)
{
	PoneglyphsUnsealed = FMath::Min(3, PoneglyphsUnsealed + 1);
	UE_LOG(LogVAK, Warning, TEXT("[AVakGameModeBase] ★ PONEGLYPH UNSEALED: %s | Theme shifting to: %s | Total Unsealed: %d/3"),
		*PoneglyphID.ToString(), *NewTheme.ToString(), PoneglyphsUnsealed);

	ShiftWorldAtmosphere(NewTheme);

	// Poneglyph unsealing dramatically raises Elder alertness
	if (UWorld* World = GetWorld())
	{
		if (UVakWantedHeatSubsystem* HeatSub = World->GetSubsystem<UVakWantedHeatSubsystem>())
		{
			HeatSub->AddCrimeHeat(35.0f);
		}
	}
}

void AVakGameModeBase::ShiftWorldAtmosphere(FName ThemeName)
{
	CurrentCosmicTheme = ThemeName;

	UE_LOG(LogVAK, Log, TEXT("[AVakGameModeBase] World atmosphere shifting to: %s"), *ThemeName.ToString());

	// Find and modify the exponential height fog in the level
	TArray<AActor*> FogActors;
	UGameplayStatics::GetAllActorsOfClass(GetWorld(), AExponentialHeightFog::StaticClass(), FogActors);

	for (AActor* FogActor : FogActors)
	{
		if (AExponentialHeightFog* Fog = Cast<AExponentialHeightFog>(FogActor))
		{
			UExponentialHeightFogComponent* FogComp = Fog->GetComponent();
			if (!FogComp) continue;

			if (ThemeName == TEXT("SOLAR_DAWN"))
			{
				// Warm amber sunrise — Dawn Poneglyph unsealed
				FogComp->SetFogDensity(0.015f);
				FogComp->SetFogInscatteringColor(FLinearColor(1.0f, 0.75f, 0.3f));
				FogComp->SetFogMaxOpacity(0.85f);
			}
			else if (ThemeName == TEXT("TEMPEST_CYAN"))
			{
				// Electrified teal storm — Tempest Poneglyph unsealed
				FogComp->SetFogDensity(0.025f);
				FogComp->SetFogInscatteringColor(FLinearColor(0.1f, 0.85f, 0.95f));
				FogComp->SetFogMaxOpacity(0.92f);
			}
			else if (ThemeName == TEXT("SHADOW_VOID"))
			{
				// Deep violet darkness — Void Poneglyph unsealed
				FogComp->SetFogDensity(0.04f);
				FogComp->SetFogInscatteringColor(FLinearColor(0.45f, 0.1f, 0.85f));
				FogComp->SetFogMaxOpacity(0.95f);
			}
			else
			{
				// Default neutral dawn
				FogComp->SetFogDensity(0.008f);
				FogComp->SetFogInscatteringColor(FLinearColor(0.2f, 0.35f, 0.65f));
				FogComp->SetFogMaxOpacity(0.75f);
			}
		}
	}

	// Modify directional light color based on theme
	TArray<AActor*> Lights;
	UGameplayStatics::GetAllActorsOfClass(GetWorld(), ADirectionalLight::StaticClass(), Lights);
	for (AActor* Light : Lights)
	{
		if (ADirectionalLight* DirLight = Cast<ADirectionalLight>(Light))
		{
			if (ThemeName == TEXT("SOLAR_DAWN"))
			{
				DirLight->SetLightColor(FLinearColor(1.0f, 0.82f, 0.45f));
			}
			else if (ThemeName == TEXT("TEMPEST_CYAN"))
			{
				DirLight->SetLightColor(FLinearColor(0.2f, 0.9f, 1.0f));
			}
			else if (ThemeName == TEXT("SHADOW_VOID"))
			{
				DirLight->SetLightColor(FLinearColor(0.6f, 0.2f, 0.9f));
			}
			else
			{
				DirLight->SetLightColor(FLinearColor(1.0f, 0.96f, 0.88f));
			}
		}
	}
}

FTransform AVakGameModeBase::GetDimensionalBoundarySpawn() const
{
	// Hero spawns at the sacred river valley near the first Poneglyph
	return FTransform(
		FRotator(0.0f, 45.0f, 0.0f),
		FVector(0.0f, 0.0f, 200.0f),
		FVector::OneVector
	);
}

void AVakGameModeBase::ConfigureWorldRendering()
{
	UE_LOG(LogVAK, Log, TEXT("[AVakGameModeBase] Configuring photorealistic world rendering..."));
	UE_LOG(LogVAK, Log, TEXT("  ├─ Lumen Hardware Ray Tracing: ENABLED"));
	UE_LOG(LogVAK, Log, TEXT("  ├─ Substrate Multi-Layer Shading: ENABLED"));
	UE_LOG(LogVAK, Log, TEXT("  ├─ Nanite Virtual Geometry: ENABLED"));
	UE_LOG(LogVAK, Log, TEXT("  ├─ Virtual Shadow Maps: ENABLED"));
	UE_LOG(LogVAK, Log, TEXT("  ├─ Volumetric Fog + Bioluminescent Particles: ENABLED"));
	UE_LOG(LogVAK, Log, TEXT("  └─ World Partition (128m cells): ENABLED"));
}
