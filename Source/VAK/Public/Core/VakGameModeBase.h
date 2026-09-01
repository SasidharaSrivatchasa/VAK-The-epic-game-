#pragma once

#include "CoreMinimal.h"
#include "GameFramework/GameModeBase.h"
#include "VakGameModeBase.generated.h"

class UVakWantedHeatSubsystem;
class UVakPoneglyphSubsystem;

/**
 * AVakGameModeBase
 * 
 * Master game mode for VAK: The Shattered Tongue.
 * Controls world initialization sequence, cosmic Elder state,
 * and coordinates all subsystem lifecycle events.
 * 
 * On BeginPlay:
 *   1. Initializes the 5 Elders cosmic suppression state
 *   2. Spawns the hero at the Dimensional Boundary spawn point
 *   3. Activates the ambient 432Hz resonance field
 *   4. Connects to the FastAPI AI voice backend
 */
UCLASS()
class VAK_API AVakGameModeBase : public AGameModeBase
{
	GENERATED_BODY()

public:
	AVakGameModeBase();

protected:
	virtual void BeginPlay() override;
	virtual void InitGame(const FString& MapName, const FString& Options, FString& ErrorMessage) override;

public:
	/** World atmosphere theme driven by Poneglyph unsealings */
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "VAK|World")
	FName CurrentCosmicTheme = TEXT("DAWN_NEUTRAL");

	/** Number of Poneglyphs unsealed (0-3) — shifts world lighting and music */
	UPROPERTY(VisibleAnywhere, BlueprintReadOnly, Category = "VAK|World")
	int32 PoneglyphsUnsealed = 0;

	/** Called by VakPoneglyphSubsystem when a relic is decoded */
	UFUNCTION(BlueprintCallable, Category = "VAK|World")
	void OnPoneglyphUnsealed(FName PoneglyphID, FName NewTheme);

	/** Shifts the entire world atmosphere: sky, fog, post-process, ambient sound */
	UFUNCTION(BlueprintCallable, Category = "VAK|World")
	void ShiftWorldAtmosphere(FName ThemeName);

	/** Returns the player spawn transform for the Dimensional Boundary */
	UFUNCTION(BlueprintPure, Category = "VAK|Spawn")
	FTransform GetDimensionalBoundarySpawn() const;

private:
	/** Initial world setup: fog density, sky atmosphere, exponential height fog */
	void ConfigureWorldRendering();
};
