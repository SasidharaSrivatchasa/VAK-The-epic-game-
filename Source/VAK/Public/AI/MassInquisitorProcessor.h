#pragma once

#include "CoreMinimal.h"
#include "MassProcessor.h"
#include "MassInquisitorProcessor.generated.h"

USTRUCT()
struct FMassVakVitalsFragment : public FMassFragment
{
	GENERATED_BODY()

	UPROPERTY(EditAnywhere, Category = "VAK|Mass")
	float Health = 100.0f;

	UPROPERTY(EditAnywhere, Category = "VAK|Mass")
	float MaxHealth = 100.0f;
};

USTRUCT()
struct FMassVakPursuitFragment : public FMassFragment
{
	GENERATED_BODY()

	UPROPERTY(EditAnywhere, Category = "VAK|Mass")
	FVector TargetPlayerLocation = FVector::ZeroVector;

	UPROPERTY(EditAnywhere, Category = "VAK|Mass")
	int32 PursuitHeatLevel = 0;

	UPROPERTY(EditAnywhere, Category = "VAK|Mass")
	bool bIsEngagedInCombat = false;
};

UCLASS()
class VAK_API UMassInquisitorProcessor : public UMassProcessor
{
	GENERATED_BODY()

public:
	UMassInquisitorProcessor();

protected:
	virtual void ConfigureQueries() override;
	virtual void Execute(FMassEntityManager& EntityManager, FMassExecutionContext& Context) override;

private:
	FMassEntityQuery InquisitorQuery;
};
