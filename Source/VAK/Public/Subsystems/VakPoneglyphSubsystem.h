#pragma once

#include "CoreMinimal.h"
#include "Subsystems/WorldSubsystem.h"
#include "VakPoneglyphSubsystem.generated.h"

UENUM(BlueprintType)
enum class EVakWorldTheme : uint8
{
	SOLAR_DAWN UMETA(DisplayName = "Solaria Dawn (Golden Spire)"),
	TEMPEST_CYAN UMETA(DisplayName = "Tempest Cyan (Abyss Trench)"),
	SHADOW_VOID UMETA(DisplayName = "Shadow Void (Dimensional Rift)")
};

USTRUCT(BlueprintType)
struct FPoneglyphData
{
	GENERATED_BODY()

	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "VAK|Poneglyph")
	FString Id;

	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "VAK|Poneglyph")
	FString Name;

	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "VAK|Poneglyph")
	FString Zone;

	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "VAK|Poneglyph")
	FVector WorldLocation = FVector::ZeroVector;

	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "VAK|Poneglyph")
	FString RuneTextJa;

	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "VAK|Poneglyph")
	FString RuneTextTe;

	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "VAK|Poneglyph")
	bool bIsDeciphered = false;
};

DECLARE_DYNAMIC_MULTICAST_DELEGATE_TwoParams(FOnPoneglyphDeciphered, const FString&, PoneglyphId, EVakWorldTheme, NewWorldTheme);

UCLASS()
class VAK_API UVakPoneglyphSubsystem : public UWorldSubsystem
{
	GENERATED_BODY()

public:
	virtual void Initialize(FSubsystemCollectionBase& Collection) override;

	UFUNCTION(BlueprintCallable, Category = "VAK|Poneglyph")
	bool DecipherPoneglyph(const FString& PoneglyphId);

	UFUNCTION(BlueprintPure, Category = "VAK|Poneglyph")
	TArray<FPoneglyphData> GetAllPoneglyphs() const { return RegisteredPoneglyphs; }

	UPROPERTY(BlueprintAssignable, Category = "VAK|Poneglyph|Events")
	FOnPoneglyphDeciphered OnPoneglyphDeciphered;

private:
	TArray<FPoneglyphData> RegisteredPoneglyphs;
	EVakWorldTheme CurrentTheme = EVakWorldTheme::SOLAR_DAWN;
};
