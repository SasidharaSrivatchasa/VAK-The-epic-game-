#pragma once

#include "CoreMinimal.h"
#include "Subsystems/GameInstanceSubsystem.h"
#include "VakLanguageSubsystem.generated.h"

/**
 * FVakJapaneseWord
 * A single Japanese word/phrase the player can unlock and use.
 */
USTRUCT(BlueprintType)
struct FVakJapaneseWord
{
	GENERATED_BODY()

	/** The word in Japanese (Hiragana/Katakana/Kanji) */
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "VAK|Language")
	FString WordJa;

	/** English meaning */
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "VAK|Language")
	FString MeaningEn;

	/** Telugu meaning */
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "VAK|Language")
	FString MeaningTe;

	/** Context hint — what situation this word is used in */
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "VAK|Language")
	FString ContextHint;

	/** Minimum Vani Level required to encounter this word */
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "VAK|Language")
	int32 RequiredVaniLevel = 1;

	/** Whether the player has unlocked this word */
	UPROPERTY(VisibleAnywhere, BlueprintReadOnly, Category = "VAK|Language")
	bool bUnlocked = false;

	/** Number of times the player has correctly used this word */
	UPROPERTY(VisibleAnywhere, BlueprintReadOnly, Category = "VAK|Language")
	int32 CorrectUsageCount = 0;
};

/**
 * FVakVaniLevel
 * Defines one level of language mastery tracked by the Vani companion.
 */
USTRUCT(BlueprintType)
struct FVakVaniLevel
{
	GENERATED_BODY()

	UPROPERTY(EditAnywhere, BlueprintReadWrite)
	int32 Level = 1;

	UPROPERTY(EditAnywhere, BlueprintReadWrite)
	FString TitleEn;

	UPROPERTY(EditAnywhere, BlueprintReadWrite)
	FString TitleTe;

	/** Number of words the player must have unlocked to reach this level */
	UPROPERTY(EditAnywhere, BlueprintReadWrite)
	int32 WordsRequired = 0;

	/** Poneglyphs visible at this level (by PoneglyphID FName) */
	UPROPERTY(EditAnywhere, BlueprintReadWrite)
	TArray<FName> PoneglyphsUnlocked;
};

// Delegates
DECLARE_DYNAMIC_MULTICAST_DELEGATE_OneParam(FOnWordUnlocked, const FVakJapaneseWord&, Word);
DECLARE_DYNAMIC_MULTICAST_DELEGATE_TwoParams(FOnVaniLevelUp, int32, NewLevel, const FString&, LevelTitle);

/**
 * UVakLanguageSubsystem
 *
 * Core language learning system for VAK.
 * 
 * Display Language: English (all UI, menus, subtitles)
 * NPC/Vani Speech: Telugu (audio + text)
 * Desired Learning Language: Japanese (words unlocked one-by-one through gameplay)
 *
 * Mechanics:
 *   - Player encounters situations that require specific Japanese words
 *   - Vani teaches the word in Telugu/English context
 *   - Player must speak/select the correct Japanese word
 *   - Correct usage increments mastery counter
 *   - Reaching word thresholds levels up Vani Level
 *   - Poneglyphs are invisible until the required Vani Level is reached
 *   - Each Poneglyph inscription requires specific unlocked Japanese vocabulary
 */
UCLASS()
class VAK_API UVakLanguageSubsystem : public UGameInstanceSubsystem
{
	GENERATED_BODY()

public:
	virtual void Initialize(FSubsystemCollectionBase& Collection) override;

	// ────────────────────────────────────────────────────
	// Word Management
	// ────────────────────────────────────────────────────

	/** Unlock a new Japanese word for the player */
	UFUNCTION(BlueprintCallable, Category = "VAK|Language")
	bool UnlockWord(const FString& WordJa);

	/** Record a correct usage of a word (increments mastery) */
	UFUNCTION(BlueprintCallable, Category = "VAK|Language")
	void RecordCorrectUsage(const FString& WordJa);

	/** Check if a specific word has been unlocked */
	UFUNCTION(BlueprintPure, Category = "VAK|Language")
	bool IsWordUnlocked(const FString& WordJa) const;

	/** Get all currently unlocked words */
	UFUNCTION(BlueprintPure, Category = "VAK|Language")
	TArray<FVakJapaneseWord> GetUnlockedWords() const;

	/** Get the total number of unlocked words */
	UFUNCTION(BlueprintPure, Category = "VAK|Language")
	int32 GetUnlockedWordCount() const;

	// ────────────────────────────────────────────────────
	// Vani Level System
	// ────────────────────────────────────────────────────

	/** Get the current Vani language mastery level */
	UFUNCTION(BlueprintPure, Category = "VAK|Language")
	int32 GetCurrentVaniLevel() const { return CurrentVaniLevel; }

	/** Check if a specific Poneglyph should be visible based on Vani Level */
	UFUNCTION(BlueprintPure, Category = "VAK|Language")
	bool IsPoneglyphVisibleForCurrentLevel(FName PoneglyphID) const;

	/** Get the list of Poneglyph IDs visible at the current level */
	UFUNCTION(BlueprintPure, Category = "VAK|Language")
	TArray<FName> GetVisiblePoneglyphIDs() const;

	// ────────────────────────────────────────────────────
	// Events
	// ────────────────────────────────────────────────────

	UPROPERTY(BlueprintAssignable, Category = "VAK|Language|Events")
	FOnWordUnlocked OnWordUnlocked;

	UPROPERTY(BlueprintAssignable, Category = "VAK|Language|Events")
	FOnVaniLevelUp OnVaniLevelUp;

private:
	/** All Japanese words in the game vocabulary */
	TArray<FVakJapaneseWord> AllWords;

	/** Vani level progression tiers */
	TArray<FVakVaniLevel> VaniLevels;

	/** Current Vani mastery level */
	int32 CurrentVaniLevel = 0;

	/** Initialize the word database and level tiers */
	void InitializeWordDatabase();
	void InitializeVaniLevels();

	/** Recalculate Vani Level based on unlocked words */
	void RecalculateVaniLevel();
};
