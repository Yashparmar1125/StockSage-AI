import torch
from datasets import load_dataset
from transformers import AutoTokenizer, AutoModelForCausalLM

# Load model and tokenizer
tokenizer = AutoTokenizer.from_pretrained("delayedkarma/mistral-7b-text-to-sql_full-model")
model = AutoModelForCausalLM.from_pretrained("delayedkarma/mistral-7b-text-to-sql_full-model")

# Check if CUDA is available
device = torch.device("cuda" if torch.cuda.is_available() else "cpu")

# Move model to the GPU if available
model.to(device)

# Text to generate SQL from
text = "How many matches scored 3–6, 7–6(5), 6–3?"

# Tokenize input
inputs = tokenizer(text, return_tensors="pt").to(device)  # Move inputs to GPU

# Generate output
outputs = model.generate(**inputs, max_new_tokens=40)

# Decode and print result
print(tokenizer.decode(outputs[0], skip_special_tokens=True))
