#pragma once

#include "CoreMinimal.h"
#include "GameFramework/Actor.h"
#include "VakPoneglyphActor.generated.h"

class UStaticMeshComponent;
class UBoxComponent;
class UNiagaraComponent;
class UNiagaraSystem;
class UPointLightComponent;
class UTimelineComponent;

DECLARE_DYNAMIC_MULTICAST_DELEGATE_TwoParams(FOnPoneglyphUnsealed, FName, PoneglyphID, FName, NewTheme);

/**
 * AVakPoneglyphActor
 * 
 * A towering ancient encrypted monolith scattered across the open world.
 * Each Poneglyph contains sealed history that the 5 Elders have suppressed.
 * 
 * Visual Appearance:
 *   - 4-meter-tall obsidian stone slab with glowing carved rune relief
 *   - Rotating cosmic ring orbit halo (3 concentric rings)
 *   - Vertical Niagara sky-beam beacon shooting into the atmosphere
 *   - Bioluminescent particle field surrounding the base
 *   - Dynamic emissive pulse synchronized to 432Hz heartbeat
 * 
 * Gameplay:
 *   - Player enters interaction radius (5m sphere)
 *   - Press [E] to begin decryption ritual
 *   - Decryption takes 8 seconds with escalating visual intensity
 *   - Upon unsealing: world atmosphere shifts, 5 Elders alert level spikes
 */
UCLASS()
class VAK_API AVakPoneglyphActor : public AActor
{
	GENERATED_BODY()

public:
	AVakPoneglyphActor();

protected:
	virtual void BeginPlay() override;

public:
	virtual void Tick(float DeltaTime) override;

	// ────────────────────────────────────────────────────
	// Identity
	// ────────────────────────────────────────────────────

	/** Unique identifier: "DAWN", "TEMPEST", or "VOID" */
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "VAK|Poneglyph")
	FName PoneglyphID = TEXT("DAWN");

	/** World atmosphere theme this Poneglyph triggers when unsealed */
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "VAK|Poneglyph")
	FName ThemeOnUnseal = TEXT("SOLAR_DAWN");

	/** Whether this Poneglyph has been decrypted */
	UPROPERTY(VisibleAnywhere, BlueprintReadOnly, Category = "VAK|Poneglyph")
	bool bIsUnsealed = false;

	/** Japanese inscription text carved into the stone */
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "VAK|Poneglyph|Lore")
	FText JapaneseInscription;

	/** Telugu translation revealed upon decryption */
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "VAK|Poneglyph|Lore")
	FText TeluguTranslation;

	// ────────────────────────────────────────────────────
	// Visual Components
	// ────────────────────────────────────────────────────

	/** The obsidian monolith stone slab mesh */
	UPROPERTY(VisibleAnywhere, BlueprintReadOnly, Category = "VAK|Poneglyph|Visual")
	TObjectPtr<UStaticMeshComponent> MonolithMesh;

	/** Interaction trigger volume (5m sphere) */
	UPROPERTY(VisibleAnywhere, BlueprintReadOnly, Category = "VAK|Poneglyph|Collision")
	TObjectPtr<UBoxComponent> InteractionVolume;

	/** Vertical sky-beam Niagara particle system */
	UPROPERTY(VisibleAnywhere, BlueprintReadOnly, Category = "VAK|Poneglyph|VFX")
	TObjectPtr<UNiagaraComponent> SkyBeamVFX;

	/** Bioluminescent ambient particle field at the base */
	UPROPERTY(VisibleAnywhere, BlueprintReadOnly, Category = "VAK|Poneglyph|VFX")
	TObjectPtr<UNiagaraComponent> AmbientSporesVFX;

	/** Niagara system asset for the decryption ritual burst */
	UPROPERTY(EditDefaultsOnly, BlueprintReadOnly, Category = "VAK|Poneglyph|VFX")
	TObjectPtr<UNiagaraSystem> DecryptionBurstVFXAsset;

	/** Rune glow emissive point light */
	UPROPERTY(VisibleAnywhere, BlueprintReadOnly, Category = "VAK|Poneglyph|Visual")
	TObjectPtr<UPointLightComponent> RuneGlowLight;

	// ────────────────────────────────────────────────────
	// Emissive Colors Per Poneglyph Type
	// ────────────────────────────────────────────────────

	/** Primary emissive glow color of the rune carvings */
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "VAK|Poneglyph|Visual")
	FLinearColor RuneEmissiveColor = FLinearColor(0.2f, 0.7f, 1.0f);

	/** Sky beam color */
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "VAK|Poneglyph|Visual")
	FLinearColor SkyBeamColor = FLinearColor(0.2f, 0.7f, 1.0f);

	/** Emissive intensity multiplier (pulsates with 432Hz heartbeat) */
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "VAK|Poneglyph|Visual")
	float EmissiveIntensity = 15.0f;

	// ────────────────────────────────────────────────────
	// Cosmic Ring Rotation
	// ────────────────────────────────────────────────────

	/** Speed of outer ring rotation (degrees/sec) */
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "VAK|Poneglyph|Animation")
	float OuterRingRotationSpeed = 12.0f;

	/** Speed of inner ring rotation (degrees/sec) */
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "VAK|Poneglyph|Animation")
	float InnerRingRotationSpeed = -18.0f;

	// ────────────────────────────────────────────────────
	// Gameplay Functions
	// ────────────────────────────────────────────────────

	/** Begin the decryption ritual sequence */
	UFUNCTION(BlueprintCallable, Category = "VAK|Poneglyph")
	void BeginDecryptionRitual();

	/** Complete unsealing — triggers world atmosphere shift */
	UFUNCTION(BlueprintCallable, Category = "VAK|Poneglyph")
	void CompleteUnsealing();

	/** Broadcast delegate when this Poneglyph is unsealed */
	UPROPERTY(BlueprintAssignable, Category = "VAK|Poneglyph")
	FOnPoneglyphUnsealed OnPoneglyphUnsealedDelegate;

private:
	UFUNCTION()
	void OnInteractionOverlapBegin(UPrimitiveComponent* OverlappedComp, AActor* OtherActor,
		UPrimitiveComponent* OtherComp, int32 OtherBodyIndex, bool bFromSweep, const FHitResult& SweepResult);

	UFUNCTION()
	void OnInteractionOverlapEnd(UPrimitiveComponent* OverlappedComp, AActor* OtherActor,
		UPrimitiveComponent* OtherComp, int32 OtherBodyIndex);

	/** Cosmic ring scene components */
	UPROPERTY()
	TObjectPtr<USceneComponent> OuterRingPivot;

	UPROPERTY()
	TObjectPtr<USceneComponent> MiddleRingPivot;

	UPROPERTY()
	TObjectPtr<USceneComponent> InnerRingPivot;

	/** Whether the player is currently inside the interaction zone */
	bool bPlayerInRange = false;

	/** Decryption progress (0.0 to 1.0) */
	float DecryptionProgress = 0.0f;

	/** Whether decryption ritual is in progress */
	bool bDecryptionActive = false;

	/** Accumulated time for emissive pulse animation */
	float PulseTimer = 0.0f;
};
