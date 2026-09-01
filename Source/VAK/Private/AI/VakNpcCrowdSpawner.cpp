#include "AI/VakNpcCrowdSpawner.h"
#include "VAK.h"
#include "Subsystems/VakWantedHeatSubsystem.h"
#include "Kismet/GameplayStatics.h"
#include "GameFramework/Character.h"

AVakNpcCrowdSpawner::AVakNpcCrowdSpawner()
{
	PrimaryActorTick.bCanEverTick = true;

	USceneComponent* Root = CreateDefaultSubobject<USceneComponent>(TEXT("Root"));
	SetRootComponent(Root);

	// Pre-populate default NPC archetypes
	{
		FVakNpcArchetype Scholar;
		Scholar.ArchetypeName = TEXT("RiverScholar");
		Scholar.WalkSpeed = 120.0f;
		Scholar.PatrolRadius = 600.0f;
		Scholar.MaxInstances = 30;
		Scholar.BiomeZone = TEXT("SACRED_VALLEY");
		Scholar.InteractionDialogue = FText::FromString(TEXT("The ancient scripts speak of a frequency that can shatter reality itself... 432 Hz."));
		Scholar.bCanBecomeHostile = false;
		NpcArchetypes.Add(Scholar);
	}
	{
		FVakNpcArchetype Scout;
		Scout.ArchetypeName = TEXT("MountainScout");
		Scout.WalkSpeed = 200.0f;
		Scout.PatrolRadius = 1200.0f;
		Scout.MaxInstances = 20;
		Scout.BiomeZone = TEXT("MOUNTAIN_RANGE");
		Scout.InteractionDialogue = FText::FromString(TEXT("The Elders have sentinels watching these peaks. Tread carefully, traveler."));
		Scout.bCanBecomeHostile = false;
		NpcArchetypes.Add(Scout);
	}
	{
		FVakNpcArchetype Priestess;
		Priestess.ArchetypeName = TEXT("TemplePriestess");
		Priestess.WalkSpeed = 80.0f;
		Priestess.PatrolRadius = 300.0f;
		Priestess.MaxInstances = 10;
		Priestess.BiomeZone = TEXT("SACRED_VALLEY");
		Priestess.InteractionDialogue = FText::FromString(TEXT("వాణి (Vani) speaks through the wind. Listen closely, chosen one."));
		Priestess.bCanBecomeHostile = false;
		NpcArchetypes.Add(Priestess);
	}
	{
		FVakNpcArchetype Trader;
		Trader.ArchetypeName = TEXT("MarketTrader");
		Trader.WalkSpeed = 0.0f; // Stationary
		Trader.PatrolRadius = 0.0f;
		Trader.MaxInstances = 15;
		Trader.BiomeZone = TEXT("SACRED_VALLEY");
		Trader.InteractionDialogue = FText::FromString(TEXT("Welcome! I have relics from before the Elders' purge. Interested?"));
		Trader.bCanBecomeHostile = false;
		NpcArchetypes.Add(Trader);
	}
	{
		FVakNpcArchetype Inquisitor;
		Inquisitor.ArchetypeName = TEXT("ElderInquisitor");
		Inquisitor.WalkSpeed = 350.0f;
		Inquisitor.PatrolRadius = 2000.0f;
		Inquisitor.MaxInstances = 12;
		Inquisitor.BiomeZone = TEXT("ALL");
		Inquisitor.InteractionDialogue = FText::FromString(TEXT("By order of the 5 Elders — HALT! Your resonance frequency has been detected!"));
		Inquisitor.bCanBecomeHostile = true;
		Inquisitor.HostileAtStars = 3;
		NpcArchetypes.Add(Inquisitor);
	}
}

void AVakNpcCrowdSpawner::BeginPlay()
{
	Super::BeginPlay();

	UE_LOG(LogVAK, Log, TEXT("════════════════════════════════════════════════════════"));
	UE_LOG(LogVAK, Log, TEXT("  VAK NPC CROWD SPAWNER — MASS ECS POPULATION ENGINE"));
	UE_LOG(LogVAK, Log, TEXT("════════════════════════════════════════════════════════"));
	UE_LOG(LogVAK, Log, TEXT("  ├─ Archetypes Registered: %d"), NpcArchetypes.Num());
	UE_LOG(LogVAK, Log, TEXT("  ├─ Max Total NPCs: %d"), MaxTotalNpcs);
	UE_LOG(LogVAK, Log, TEXT("  ├─ Spawn Radius: %.0f cm"), SpawnRadius);
	UE_LOG(LogVAK, Log, TEXT("  └─ Despawn Radius: %.0f cm"), DespawnRadius);

	for (const FVakNpcArchetype& Archetype : NpcArchetypes)
	{
		UE_LOG(LogVAK, Log, TEXT("    ✦ %s | Speed: %.0f | Patrol: %.0f | Max: %d | Biome: %s | Hostile: %s"),
			*Archetype.ArchetypeName.ToString(),
			Archetype.WalkSpeed,
			Archetype.PatrolRadius,
			Archetype.MaxInstances,
			*Archetype.BiomeZone.ToString(),
			Archetype.bCanBecomeHostile ? TEXT("YES") : TEXT("NO"));
	}
}

void AVakNpcCrowdSpawner::Tick(float DeltaTime)
{
	Super::Tick(DeltaTime);

	// Periodic NPC spawn check
	SpawnTickTimer += DeltaTime;
	if (SpawnTickTimer >= SpawnInterval)
	{
		SpawnTickTimer = 0.0f;
		AttemptNpcSpawn();
	}

	// Poll wanted heat status
	UpdateWantedBehaviors();
}

void AVakNpcCrowdSpawner::AttemptNpcSpawn()
{
	if (CurrentNpcCount >= MaxTotalNpcs) return;

	APawn* PlayerPawn = UGameplayStatics::GetPlayerPawn(GetWorld(), 0);
	if (!PlayerPawn) return;

	FVector PlayerLoc = PlayerPawn->GetActorLocation();

	// In production, this would use Mass Entity spawning with MassEntitySubsystem
	// For now, log the spawn attempt for Blueprint integration
	UE_LOG(LogVAK, Verbose, TEXT("[AVakNpcCrowdSpawner] Spawn check near player at %s | Current: %d / %d"),
		*PlayerLoc.ToString(), CurrentNpcCount, MaxTotalNpcs);
}

void AVakNpcCrowdSpawner::UpdateWantedBehaviors()
{
	if (UWorld* World = GetWorld())
	{
		if (UVakWantedHeatSubsystem* HeatSub = World->GetSubsystem<UVakWantedHeatSubsystem>())
		{
			int32 NewStars = HeatSub->GetCurrentStars();

			if (NewStars != CurrentWantedStars)
			{
				CurrentWantedStars = NewStars;

				if (CurrentWantedStars >= 4)
				{
					TriggerCivilianPanic();
					SpawnElderInquisitors(CurrentWantedStars * 2);
				}
				else if (CurrentWantedStars == 0)
				{
					ResetTopeacefulState();
				}
			}
		}
	}
}

void AVakNpcCrowdSpawner::TriggerCivilianPanic()
{
	UE_LOG(LogVAK, Warning, TEXT("★★★ CIVILIAN PANIC — All non-hostile NPCs are FLEEING! ★★★"));
	UE_LOG(LogVAK, Warning, TEXT("  Wanted Heat: %d Stars — The 5 Elders have dispatched Inquisitors!"), CurrentWantedStars);
}

void AVakNpcCrowdSpawner::SpawnElderInquisitors(int32 Count)
{
	UE_LOG(LogVAK, Warning, TEXT("★ ELDER INQUISITORS DEPLOYED: %d hostile sentinels hunting the player!"), Count);
}

void AVakNpcCrowdSpawner::ResetTopeacefulState()
{
	UE_LOG(LogVAK, Log, TEXT("[AVakNpcCrowdSpawner] Wanted Heat cleared — NPCs returning to peaceful patrol."));
}
