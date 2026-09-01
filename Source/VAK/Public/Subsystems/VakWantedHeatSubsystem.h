#pragma once

#include "CoreMinimal.h"
#include "Subsystems/WorldSubsystem.h"
#include "VakWantedHeatSubsystem.generated.h"

DECLARE_DYNAMIC_MULTICAST_DELEGATE_TwoParams(FOnVakWantedHeatChanged, int32, NewStars, float, NewHeatScore);
DECLARE_DYNAMIC_MULTICAST_DELEGATE_OneParam(FOnElderInquisitorStrikeDispatched, const FString&, ElderTitle);

UCLASS()
class VAK_API UVakWantedHeatSubsystem : public UWorldSubsystem
{
	GENERATED_BODY()

public:
	virtual void Initialize(FSubsystemCollectionBase& Collection) override;

	UFUNCTION(BlueprintCallable, Category = "VAK|Wanted")
	void AddCrimeHeat(float Amount);

	UFUNCTION(BlueprintCallable, Category = "VAK|Wanted")
	void ClearCrimeHeat();

	UFUNCTION(BlueprintPure, Category = "VAK|Wanted")
	int32 GetCurrentWantedStars() const { return CurrentStars; }

	UFUNCTION(BlueprintPure, Category = "VAK|Wanted")
	float GetCurrentHeatScore() const { return CurrentHeatScore; }

	UPROPERTY(BlueprintAssignable, Category = "VAK|Wanted|Events")
	FOnVakWantedHeatChanged OnWantedHeatChanged;

	UPROPERTY(BlueprintAssignable, Category = "VAK|Wanted|Events")
	FOnElderInquisitorStrikeDispatched OnElderInquisitorStrike;

private:
	float CurrentHeatScore = 0.0f;
	int32 CurrentStars = 0;
};
