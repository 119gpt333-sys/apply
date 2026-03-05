# GitHub 저장소 연결 방법

## 1. GitHub에서 새 저장소 생성

1. https://github.com/new 접속
2. Repository name: `apply` (또는 원하는 이름)
3. Public 선택
4. **"Add a README file" 체크 해제** (이미 로컬에 있음)
5. Create repository 클릭

## 2. 로컬 저장소를 GitHub에 푸시

저장소 생성 후 GitHub에서 표시되는 URL을 사용하세요.

```bash
# origin 추가 (본인 GitHub 사용자명과 저장소명으로 변경)
git remote add origin https://github.com/YOUR_USERNAME/apply.git

# main 브랜치로 푸시
git branch -M main
git push -u origin main
```

또는 SSH를 사용하는 경우:

```bash
git remote add origin git@github.com:YOUR_USERNAME/apply.git
git branch -M main
git push -u origin main
```

## 3. Git 사용자 정보 설정 (선택)

아직 설정하지 않았다면:

```bash
git config --global user.email "your-email@example.com"
git config --global user.name "Your Name"
```
