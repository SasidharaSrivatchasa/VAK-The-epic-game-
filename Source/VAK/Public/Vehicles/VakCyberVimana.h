#pragma once

#include "CoreMinimal.h"
#include "GameFramework/Pawn.h"
#include "VakCyberVimana.generated.h"

class UStaticMeshComponent;
class UCameraComponent;
class USpringArmComponent;
class UNiagaraComponent;

UCLASS()
class VAK_API AVakCyberVimana : public APawn
{
	GENERATED_BODY()

public:
	AVakCyberVimana();

protected:
	virtual void BeginPlay() override;

public:
	virtual void Tick(float DeltaTime) override;
	virtual void SetupPlayerInputComponent(class UInputComponent* PlayerInputComponent) override;

	UFUNCTION(BlueprintCallable, Category = "VAK|Vehicle")
	void CommandeerVimana(APawn* DriverPawn);

	UFUNCTION(BlueprintCallable, Category = "VAK|Vehicle")
	void DismountVimana();

	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "VAK|Vehicle")
	float MaxFlightSpeed = 3500.0f;

	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "VAK|Vehicle")
	float HoverAltitude = 350.0f;

private:
	UPROPERTY(VisibleAnywhere, BlueprintReadOnly, Category = "Mesh", meta = (AllowPrivateAccess = "true"))
	UStaticMeshComponent* HullMesh;

	UPROPERTY(VisibleAnywhere, BlueprintReadOnly, Category = "Camera", meta = (AllowPrivateAccess = "true"))
	USpringArmComponent* CameraBoom;

	UPROPERTY(VisibleAnywhere, BlueprintReadOnly, Category = "Camera", meta = (AllowPrivateAccess = "true"))
	UCameraComponent* FollowCamera;

	UPROPERTY(VisibleAnywhere, BlueprintReadOnly, Category = "VFX", meta = (AllowPrivateAccess = "true"))
	UNiagaraComponent* PlasmaRingsVFX;

	APawn* CurrentPilot = nullptr;
};
