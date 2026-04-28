#!/usr/bin/env sh
 
 
set -e 
 
pnpm docs:build 
 

cd docs/.vuepress/dist  
 
git init  
git add -A
git commit -m 'deploy'
 

git push -f https://github.com/shenbudu/shenbudu.github.io.git master:gh-pages
 
cd -
 
rm -rf docs/.vuepress/dist

pause