#pragma once

#include "CoreMinimal.h"
#include "GameFramework/Character.h"
#include "InputActionValue.h"
#include "VakHeroCharacter.generated.h"

class UCameraComponent;
class USpringArmComponent;
class UInputMappingContext;
class UInputAction;
class UNiagaraComponent;
class UNiagaraSystem;

UCLASS()
class VAK_API AVakHeroCharacter : public ACharacter
{
	GENERATED_BODY()

public:
	AVakHeroCharacter();

protected:
	virtual void BeginPlay() override;
	virtual void SetupPlayerInputComponent(class UInputComponent* PlayerInputComponent) override;

	// Enhanced Input Actions
	void Move(const FInputActionValue& Value);
	void Look(const FInputActionValue& Value);
	void StartSprint();
	void StopSprint();
	void ExecuteLightAttack();
	void ExecuteVakSoundBlast();
	void TriggerVoicecastMode();

public:
	virtual void Tick(float DeltaTime) override;

	// Core Stats
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "VAK|Stats")
	float Health = 100.0f;

	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "VAK|Stats")
	float MaxHealth = 100.0f;

	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "VAK|Stats")
	float Mana = 100.0f;

	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "VAK|Stats")
	float MaxMana = 100.0f;

	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "VAK|Stats")
	float VakResonance = 80.0f; // 0 - 100% 432Hz Sound Frequency

	// Combat VFX
	UPROPERTY(EditDefaultsOnly, Category = "VAK|Combat|VFX")
	UNiagaraSystem* FlameSlashVFX;

	UPROPERTY(EditDefaultsOnly, Category = "VAK|Combat|VFX")
	UNiagaraSystem* VakSoundwaveBlastVFX;

	UPROPERTY(EditDefaultsOnly, Category = "VAK|Combat|VFX")
	UNiagaraSystem* ShadowMistAuraVFX;

private:
	UPROPERTY(VisibleAnywhere, BlueprintReadOnly, Category = "Camera", meta = (AllowPrivateAccess = "true"))
	USpringArmComponent* CameraBoom;

	UPROPERTY(VisibleAnywhere, BlueprintReadOnly, Category = "Camera", meta = (AllowPrivateAccess = "true"))
	UCameraComponent* FollowCamera;

	UPROPERTY(VisibleAnywhere, BlueprintReadOnly, Category = "VFX", meta = (AllowPrivateAccess = "true"))
	UNiagaraComponent* ShadowMistComp;

	bool bIsSprinting = false;
	int32 AttackComboIndex = 0;
};
