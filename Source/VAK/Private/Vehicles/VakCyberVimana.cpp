#include "Vehicles/VakCyberVimana.h"
#include "VAK.h"
#include "Components/StaticMeshComponent.h"
#include "Camera/CameraComponent.h"
#include "GameFramework/SpringArmComponent.h"
#include "NiagaraComponent.h"
#include "Subsystems/VakWantedHeatSubsystem.h"

AVakCyberVimana::AVakCyberVimana()
{
	PrimaryActorTick.bCanEverTick = true;

	HullMesh = CreateDefaultSubobject<UStaticMeshComponent>(TEXT("HullMesh"));
	RootComponent = HullMesh;

	CameraBoom = CreateDefaultSubobject<USpringArmComponent>(TEXT("CameraBoom"));
	CameraBoom->SetupAttachment(RootComponent);
	CameraBoom->TargetArmLength = 650.0f;
	CameraBoom->bUsePawnControlRotation = true;

	FollowCamera = CreateDefaultSubobject<UCameraComponent>(TEXT("FollowCamera"));
	FollowCamera->SetupAttachment(CameraBoom, USpringArmComponent::SocketName);
	FollowCamera->bUsePawnControlRotation = false;

	PlasmaRingsVFX = CreateDefaultSubobject<UNiagaraComponent>(TEXT("PlasmaRingsVFX"));
	PlasmaRingsVFX->SetupAttachment(RootComponent);
}

void AVakCyberVimana::BeginPlay()
{
	Super::BeginPlay();
	UE_LOG(LogVAK, Log, TEXT("[AVakCyberVimana] Cyber-Vimana parked on landing pad."));
}

void AVakCyberVimana::Tick(float DeltaTime)
{
	Super::Tick(DeltaTime);

	if (CurrentPilot)
	{
		// Gentle anti-gravity bobbing
		FVector NewLoc = GetActorLocation();
		NewLoc.Z = HoverAltitude + FMath::Sin(GetWorld()->GetTimeSeconds() * 2.5f) * 25.0f;
		SetActorLocation(NewLoc);
	}
}

void AVakCyberVimana::SetupPlayerInputComponent(UInputComponent* PlayerInputComponent)
{
	Super::SetupPlayerInputComponent(PlayerInputComponent);
}

void AVakCyberVimana::CommandeerVimana(APawn* DriverPawn)
{
	if (!DriverPawn) return;

	CurrentPilot = DriverPawn;
	CurrentPilot->SetActorHiddenInGame(true);
	CurrentPilot->SetActorEnableCollision(false);

	if (AController* ControllerInst = DriverPawn->GetController())
	{
		ControllerInst->Possess(this);
	}

	UE_LOG(LogVAK, Log, TEXT("[AVakCyberVimana] Commandeered by Awakened Hero!"));

	// Hijacking an advanced craft raises wanted heat
	if (UWorld* World = GetWorld())
	{
		if (UVakWantedHeatSubsystem* HeatSubsystem = World->GetSubsystem<UVakWantedHeatSubsystem>())
		{
			HeatSubsystem->AddCrimeHeat(15.0f);
		}
	}
}

void AVakCyberVimana::DismountVimana()
{
	if (!CurrentPilot) return;

	CurrentPilot->SetActorHiddenInGame(false);
	CurrentPilot->SetActorEnableCollision(true);
	CurrentPilot->SetActorLocation(GetActorLocation() + FVector(0.0f, 200.0f, 50.0f));

	if (AController* ControllerInst = GetController())
	{
		ControllerInst->Possess(CurrentPilot);
	}

	CurrentPilot = nullptr;
	UE_LOG(LogVAK, Log, TEXT("[AVakCyberVimana] Hero dismounted Cyber-Vimana."));
}
