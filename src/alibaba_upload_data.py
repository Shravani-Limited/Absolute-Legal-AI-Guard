import dashscope
import os

dashscope.api_key = 'sk-0a298a8de7ec4e60bd87b1f99092daae'
dashscope.base_http_api_url = 'https://dashscope-intl.aliyuncs.com/api/v1'

FILE_PATH = '/home/ubuntu/DeployFlow-Guard/data/alibaba_legal_elite_corpus.jsonl'

def upload_file():
    print(f'🚀 Uploading {FILE_PATH} to Alibaba Model Studio...')
    if not os.path.exists(FILE_PATH):
        print(f'❌ File {FILE_PATH} not found!')
        return

    try:
        # DashScope SDK uses file_path as a positional or keyword argument
        response = dashscope.Files.upload(file_path=FILE_PATH, description='Elite Legal Corpus for SFT')
        if response.status_code == 200:
            print('✅ Upload successful!')
            print(f'📌 File ID: {response.output["id"]}')
            with open('alibaba_file_id.txt', 'w') as f:
                f.write(response.output['id'])
        else:
            print(f'❌ Upload failed: {response.status_code} - {response.message}')
    except Exception as e:
        print(f'❌ Error: {e}')

if __name__ == '__main__':
    upload_file()
