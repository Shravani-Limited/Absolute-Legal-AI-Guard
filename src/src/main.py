import os
from presidio_analyzer import AnalyzerEngine, PatternRecognizer, Pattern
from presidio_anonymizer import AnonymizerEngine
from langchain_anthropic import ChatAnthropic

# 1. Define UK-Specific Patterns
uk_postcode_pattern = Pattern(name="uk_postcode", regex=r"([A-Z]{1,2}[0-9][A-Z0-9]? [0-9][A-Z]{2})", score=0.8)
uk_ni_pattern = Pattern(name="uk_ni", regex=r"([A-Z]{2}[0-9]{6}[A-D])", score=0.8)

# 2. Initialize Engines
analyzer = AnalyzerEngine(default_score_threshold=0.4)
anonymizer = AnonymizerEngine()

# Add UK recognizers
uk_postcode_recognizer = PatternRecognizer(supported_entity="UK_POSTCODE", patterns=[uk_postcode_pattern])
uk_ni_recognizer = PatternRecognizer(supported_entity="UK_NI", patterns=[uk_ni_pattern])
analyzer.registry.add_recognizer(uk_postcode_recognizer)
analyzer.registry.add_recognizer(uk_ni_recognizer)

def process_secure_prompt(user_input: str):
    # Analyze for PII
    results = analyzer.analyze(text=user_input, entities=["PERSON", "EMAIL_ADDRESS", "UK_POSTCODE", "UK_NI"], language='en')
    
    # Anonymize (Mask)
    anonymized_result = anonymizer.anonymize(text=user_input, analyzer_results=results)
    safe_text = anonymized_result.text
    
    # Send to Claude
    llm = ChatAnthropic(model="claude-3-opus-20240229")
    response = llm.invoke(f"You are a professional assistant. Answer this query: {safe_text}")
    
    return {
        "original": user_input,
        "masked": safe_text,
        "response": response.content,
        "pii_found": [r.entity_type for r in results]
    }

# Example Usage
if __name__ == "__main__":
    test_prompt = "My name is John Smith from SW1A 1AA and my NI number is QQ123456C. Can you help me write a GP referral letter?"
    print(process_secure_prompt(test_prompt))
