#pragma once

#include "CoreMinimal.h"
#include "GameFramework/Actor.h"
#include "VakNpcCrowdSpawner.generated.h"

class UMassEntitySubsystem;

/**
 * NPC Archetype Definition
 * Defines a single type of NPC that can be spawned into the world.
 */
USTRUCT(BlueprintType)
struct FVakNpcArchetype
{
	GENERATED_BODY()

	/** Display name (e.g., "River Scholar", "Mountain Scout", "Temple Priestess") */
	UPROPERTY(EditAnywhere, BlueprintReadWrite)
	FName ArchetypeName = TEXT("Villager");

	/** Skeletal mesh asset path for the NPC body */
	UPROPERTY(EditAnywhere, BlueprintReadWrite)
	TSoftObjectPtr<USkeletalMesh> BodyMesh;

	/** Animation Blueprint class for idle/walk/patrol behaviors */
	UPROPERTY(EditAnywhere, BlueprintReadWrite)
	TSoftClassPtr<UAnimInstance> AnimBlueprintClass;

	/** Base walking speed (cm/s) */
	UPROPERTY(EditAnywhere, BlueprintReadWrite)
	float WalkSpeed = 150.0f;

	/** Patrol radius around spawn point (cm) */
	UPROPERTY(EditAnywhere, BlueprintReadWrite)
	float PatrolRadius = 800.0f;

	/** Maximum number of this archetype to spawn */
	UPROPERTY(EditAnywhere, BlueprintReadWrite)
	int32 MaxInstances = 20;

	/** Biome zone where this NPC type spawns */
	UPROPERTY(EditAnywhere, BlueprintReadWrite)
	FName BiomeZone = TEXT("SACRED_VALLEY");

	/** Dialogue line when interacted with */
	UPROPERTY(EditAnywhere, BlueprintReadWrite)
	FText InteractionDialogue;

	/** Whether this NPC becomes hostile when Wanted Heat exceeds threshold */
	UPROPERTY(EditAnywhere, BlueprintReadWrite)
	bool bCanBecomeHostile = false;

	/** Wanted Heat threshold at which this NPC becomes hostile (1-5 stars) */
	UPROPERTY(EditAnywhere, BlueprintReadWrite, meta = (ClampMin = "1", ClampMax = "5"))
	int32 HostileAtStars = 3;
};

/**
 * AVakNpcCrowdSpawner
 * 
 * Spawns and manages large-scale NPC populations using Unreal's Mass Framework ECS.
 * Each NPC archetype has defined behaviors, patrol routes, and interaction logic.
 * 
 * NPC Types:
 *   - River Scholars: Wander the Sacred Valley, share lore about Poneglyphs
 *   - Mountain Scouts: Patrol mountain trails, warn of Elder sentinels
 *   - Temple Priestesses: Guard the ancient shrines, offer healing
 *   - Market Traders: Stand at fixed stalls, trade items
 *   - Elder Inquisitors: Hostile sentinels that hunt at high Wanted Heat
 * 
 * At 4-5 Star Wanted Heat, all non-hostile NPCs flee and Inquisitors spawn.
 */
UCLASS()
class VAK_API AVakNpcCrowdSpawner : public AActor
{
	GENERATED_BODY()

public:
	AVakNpcCrowdSpawner();

protected:
	virtual void BeginPlay() override;

public:
	virtual void Tick(float DeltaTime) override;

	// ────────────────────────────────────────────────────
	// NPC Archetypes
	// ────────────────────────────────────────────────────

	/** List of all NPC archetypes to spawn into the world */
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "VAK|NPC|Archetypes")
	TArray<FVakNpcArchetype> NpcArchetypes;

	// ────────────────────────────────────────────────────
	// Population Control
	// ────────────────────────────────────────────────────

	/** Total maximum NPCs alive in the world at once */
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "VAK|NPC|Population")
	int32 MaxTotalNpcs = 200;

	/** Current number of live NPCs */
	UPROPERTY(VisibleAnywhere, BlueprintReadOnly, Category = "VAK|NPC|Population")
	int32 CurrentNpcCount = 0;

	/** Spawn radius around the player (cm) — NPCs spawn within this radius */
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "VAK|NPC|Population")
	float SpawnRadius = 100000.0f;

	/** Despawn radius (cm) — NPCs beyond this distance are removed */
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "VAK|NPC|Population")
	float DespawnRadius = 150000.0f;

	// ────────────────────────────────────────────────────
	// Wanted Heat Response
	// ────────────────────────────────────────────────────

	/** Current wanted heat level from VakWantedHeatSubsystem */
	UPROPERTY(VisibleAnywhere, BlueprintReadOnly, Category = "VAK|NPC|Wanted")
	int32 CurrentWantedStars = 0;

	/** Forces all civilian NPCs to flee */
	UFUNCTION(BlueprintCallable, Category = "VAK|NPC")
	void TriggerCivilianPanic();

	/** Spawns Elite Elder Inquisitor sentinels */
	UFUNCTION(BlueprintCallable, Category = "VAK|NPC")
	void SpawnElderInquisitors(int32 Count);

	/** Resets all NPCs to peaceful patrol behavior */
	UFUNCTION(BlueprintCallable, Category = "VAK|NPC")
	void ResetTopeacefulState();

private:
	/** Spawn timer accumulator */
	float SpawnTickTimer = 0.0f;

	/** Spawn interval (seconds between spawn checks) */
	float SpawnInterval = 2.0f;

	/** Attempt to spawn NPCs near the player based on biome */
	void AttemptNpcSpawn();

	/** Update NPC behaviors based on current Wanted Heat */
	void UpdateWantedBehaviors();
};
