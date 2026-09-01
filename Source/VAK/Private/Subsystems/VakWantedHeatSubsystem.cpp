#include "Subsystems/VakWantedHeatSubsystem.h"
#include "VAK.h"

void UVakWantedHeatSubsystem::Initialize(FSubsystemCollectionBase& Collection)
{
	Super::Initialize(Collection);
	CurrentHeatScore = 0.0f;
	CurrentStars = 0;
	UE_LOG(LogVAK, Log, TEXT("[VakWantedHeatSubsystem] GTA-Style Wanted Engine Initialized."));
}

void UVakWantedHeatSubsystem::AddCrimeHeat(float Amount)
{
	CurrentHeatScore = FMath::Clamp(CurrentHeatScore + Amount, 0.0f, 100.0f);
	int32 NewStars = FMath::Clamp(FMath::FloorToInt(CurrentHeatScore / 20.0f), 0, 5);

	if (NewStars != CurrentStars)
	{
		CurrentStars = NewStars;
		UE_LOG(LogVAK, Warning, TEXT("[VakWantedHeatSubsystem] Wanted Stars Changed: %d Stars (Score: %.1f)"), CurrentStars, CurrentHeatScore);

		if (CurrentStars >= 3)
		{
			OnElderInquisitorStrike.Broadcast(TEXT("Elder of Law & Void Inquisitors"));
		}
	}

	OnWantedHeatChanged.Broadcast(CurrentStars, CurrentHeatScore);
}

void UVakWantedHeatSubsystem::ClearCrimeHeat()
{
	CurrentHeatScore = 0.0f;
	CurrentStars = 0;
	OnWantedHeatChanged.Broadcast(0, 0.0f);
	UE_LOG(LogVAK, Log, TEXT("[VakWantedHeatSubsystem] Crime Heat Cleared by Poneglyph Relic unsealing."));
}
