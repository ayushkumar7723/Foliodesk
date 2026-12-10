package com.example.library_management_project.service;

import com.example.library_management_project.dto.*;
import com.example.library_management_project.entity.Member;
import com.example.library_management_project.exception.DuplicateResourceException;
import com.example.library_management_project.exception.ResourceNotFoundException;
import com.example.library_management_project.repository.BorrowRecordRepository;
import com.example.library_management_project.repository.MemberRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class MemberService {
    private final MemberRepository memberRepository;
    private final BorrowRecordRepository borrowRecordRepository;

    public MemberService(
            MemberRepository memberRepository,
            BorrowRecordRepository borrowRecordRepository) {

        this.memberRepository = memberRepository;
        this.borrowRecordRepository = borrowRecordRepository;
    }

    public CreateMemberResponseDTO createMember(CreateMemberRequestDTO memberReqDto) {
        Member member = mapToEntity(memberReqDto);

        if(emailExist(member)){
            throw new DuplicateResourceException("Member with email " + member.getEmail() + " already exists");
        }

        Member memberResp = memberRepository.save(member);
        CreateMemberResponseDTO responseDto = mapToDto(memberResp);
        responseDto.setMessage("Member saved successfully");
        return responseDto;

    }

    public CreateMemberResponseDTO getMember(Long id) {
        Member memberResp = memberRepository
                .findByIdAndDeletedIsFalse(id)
                .orElseThrow(() ->
                        new ResourceNotFoundException("Member with id " + id + " not found"));
        return mapToDto(memberResp);
    }


    public List<CreateMemberResponseDTO> getallMember() {
        List<Member> memberList = memberRepository.findByDeletedIsFalse();

        return memberList.stream()
                .map(this::mapToDto)
                .toList();
    }

    public List<CreateMemberResponseDTO> getAllMembersWithStatus() {

        List<Member> memberList = memberRepository.findAll();

        return memberList.stream()
                .map(this::mapToDto)
                .toList();
    }

    public UpdateMemberResponseDTO updateMember(Long id, UpdateMemberRequestDTO memberReq) {
        Member existingMember = memberRepository
                .findByIdAndDeletedIsFalse(id)
                .orElseThrow(() ->
                        new ResourceNotFoundException("Member with id " + id + " not found"));

        boolean emailAlreadyExists =
                memberRepository.existsByEmailAndIdNot(
                        memberReq.getEmail(), id);

        if (emailAlreadyExists) {
            throw new DuplicateResourceException(
                    "Member with email " + memberReq.getEmail()
                            + " already exists");
        }
        existingMember.setName(memberReq.getName());
        existingMember.setEmail(memberReq.getEmail());
        existingMember.setPhoneNo(memberReq.getPhoneNo());
        existingMember.setUpdatedAt(LocalDateTime.now());

        Member savedMember = memberRepository.save(existingMember);
        UpdateMemberResponseDTO responseDto = mapToUpdateDto(savedMember);
        responseDto.setMessage("Member updated successfully");

        return responseDto;

    }

    public void deleteMember(Long id){
        Member memberToBeDeleted = memberRepository
                .findById(id)
                .orElseThrow(() ->
                        new ResourceNotFoundException("Member with id "+id+" not found"));

        if (Boolean.FALSE.equals(memberToBeDeleted.getDeleted())) {
            throw new org.springframework.web.server.ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Deactivate the member before permanently deleting"
            );
        }

        if (borrowRecordRepository.existsByMemberId(id)) {
            throw new org.springframework.web.server.ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Cannot permanently delete a member with borrowing history"
            );
        }


        memberRepository.delete(memberToBeDeleted);
    }

    public  void deleteMemberSoftly(Long id){
        Member memberToBeDeleted = memberRepository
                .findByIdAndDeletedIsFalse(id)
                .orElseThrow(() ->
                        new ResourceNotFoundException("Member with id "+id+ " not found"));

        memberToBeDeleted.setDeleted(true);
        memberToBeDeleted.setUpdatedAt(LocalDateTime.now());

        if (borrowRecordRepository
                .existsByMemberIdAndReturnDateIsNull(id)) {

            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Cannot deactivate member with outstanding borrowed books"
            );
        }

        memberRepository.save(memberToBeDeleted);

    }

    public void restoreMember(Long id) {

        Member memberToBeRestored = memberRepository
                .findById(id)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Member with id " + id + " not found"));

        if (Boolean.FALSE.equals(memberToBeRestored.getDeleted())) {
            return;
        }

        memberToBeRestored.setDeleted(false);
        memberToBeRestored.setUpdatedAt(LocalDateTime.now());

        memberRepository.save(memberToBeRestored);
    }

    private Member mapToEntity(CreateMemberRequestDTO memberRequestDTO) {
        Member member = new Member();

        member.setName(memberRequestDTO.getName());
        member.setEmail(memberRequestDTO.getEmail());
        member.setPhoneNo(memberRequestDTO.getPhoneNo());
        LocalDateTime now = LocalDateTime.now();
        member.setCreatedAt(now);
        member.setUpdatedAt(now);
        member.setDeleted(false);
        return member;
    }

    private CreateMemberResponseDTO mapToDto(Member member){
        CreateMemberResponseDTO responseDto = new CreateMemberResponseDTO();

        responseDto.setId(member.getId());
        responseDto.setName(member.getName());
        responseDto.setEmail(member.getEmail());
        responseDto.setPhoneNo(member.getPhoneNo());
        responseDto.setCreatedAt(member.getCreatedAt());
        responseDto.setUpdatedAt(member.getUpdatedAt());
        responseDto.setDeleted(member.getDeleted());

        return responseDto;

    }

    private UpdateMemberResponseDTO mapToUpdateDto(Member member){
        UpdateMemberResponseDTO responseDto = new UpdateMemberResponseDTO();


        responseDto.setId(member.getId());
        responseDto.setName(member.getName());
        responseDto.setPhoneNo(member.getPhoneNo());
        responseDto.setEmail(member.getEmail());
        responseDto.setUpdatedAt(member.getUpdatedAt());

        return responseDto;
    }


    private boolean emailExist(Member member){

        return memberRepository.existsByEmail(member.getEmail());
    }


}
